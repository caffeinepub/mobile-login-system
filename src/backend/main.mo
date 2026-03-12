import Map "mo:core/Map";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import List "mo:core/List";
import Nat64 "mo:core/Nat64";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Singleton initialization for admin
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Types
  type MobileNumber = Text;
  type PasswordHash = Text;
  type SessionToken = Text;

  public type UserProfile = {
    name : Text;
    mobileNumber : MobileNumber;
  };

  type UserData = {
    name : Text;
    mobileNumber : MobileNumber;
    passwordHash : PasswordHash;
  };

  module Session {
    public func compare(session1 : Session, session2 : Session) : Order.Order {
      Text.compare(session1.token, session2.token);
    };
  };

  type Session = {
    token : SessionToken;
    principal : Principal;
    lastActive : Nat64;
  };

  // Storage: Map from Principal to UserData
  let userData = Map.empty<Principal, UserData>();
  // Index: Map from mobile number to Principal for login lookup
  let mobileToPrincipal = Map.empty<MobileNumber, Principal>();
  let sessions = Map.empty<SessionToken, Session>();

  // Register: Anyone can register (no authorization check needed)
  public shared ({ caller }) func register(name : Text, mobileNumber : Text, passwordHash : Text) : async () {
    // Check if mobile number already exists
    if (mobileToPrincipal.containsKey(mobileNumber)) {
      Runtime.trap("Mobile number already registered");
    };

    let newUserData : UserData = {
      name;
      mobileNumber;
      passwordHash;
    };

    userData.add(caller, newUserData);
    mobileToPrincipal.add(mobileNumber, caller);

    // Assign user role to the newly registered user
    AccessControl.assignRole(accessControlState, caller, caller, #user);
  };

  // Login: Anyone can login (no authorization check needed)
  public shared ({ caller }) func login(mobileNumber : Text, passwordHash : Text) : async SessionToken {
    let userPrincipal = switch (mobileToPrincipal.get(mobileNumber)) {
      case (null) { Runtime.trap("User not found") };
      case (?principal) { principal };
    };

    let user = switch (userData.get(userPrincipal)) {
      case (null) { Runtime.trap("User not found") };
      case (?user) { user };
    };

    if (user.passwordHash != passwordHash) {
      Runtime.trap("Invalid credentials");
    };

    let token = generateToken(userPrincipal, mobileNumber);
    let session : Session = {
      token;
      principal = userPrincipal;
      lastActive = Nat64.fromNat(0);
    };

    sessions.add(token, session);
    token;
  };

  // Get profile using session token - requires user role
  public shared ({ caller }) func getProfile(token : SessionToken) : async {
    name : Text;
    mobileNumber : MobileNumber;
  } {
    let session = getSession(token);

    // Authorization: Only users can get profiles
    if (not (AccessControl.hasPermission(accessControlState, session.principal, #user))) {
      Runtime.trap("Unauthorized: Only users can get profiles");
    };

    let user = switch (userData.get(session.principal)) {
      case (null) { Runtime.trap("User not found") };
      case (?user) { user };
    };

    {
      name = user.name;
      mobileNumber = user.mobileNumber;
    };
  };

  // Logout - requires user role
  public shared ({ caller }) func logout(token : SessionToken) : async () {
    let session = getSession(token);

    // Authorization: Only users can logout
    if (not (AccessControl.hasPermission(accessControlState, session.principal, #user))) {
      Runtime.trap("Unauthorized: Only users can logout");
    };

    sessions.remove(token);
  };

  // Delete account - removes all user data
  public shared ({ caller }) func deleteAccount(token : SessionToken) : async () {
    let session = getSession(token);

    // Authorization: Only users can delete their own account
    if (not (AccessControl.hasPermission(accessControlState, session.principal, #user))) {
      Runtime.trap("Unauthorized: Only users can delete accounts");
    };

    // Get user data to find mobile number for index cleanup
    let user = switch (userData.get(session.principal)) {
      case (null) { Runtime.trap("User not found") };
      case (?u) { u };
    };

    // Remove session
    sessions.remove(token);
    // Remove mobile index
    mobileToPrincipal.remove(user.mobileNumber);
    // Remove user data
    userData.remove(session.principal);
  };

  // Required by frontend: Get caller's user profile - requires user role
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    // Authorization: Only users can get their profile
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get profiles");
    };

    switch (userData.get(caller)) {
      case (null) { null };
      case (?user) {
        ?{
          name = user.name;
          mobileNumber = user.mobileNumber;
        };
      };
    };
  };

  // Required by frontend: Save caller's user profile - requires user role
  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    // Authorization: Only users can save profiles
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };

    let existingUser = switch (userData.get(caller)) {
      case (null) { Runtime.trap("User not found") };
      case (?user) { user };
    };

    // Check if mobile number is being changed to one that already exists
    if (profile.mobileNumber != existingUser.mobileNumber) {
      if (mobileToPrincipal.containsKey(profile.mobileNumber)) {
        Runtime.trap("Mobile number already registered");
      };
      // Remove old mobile number mapping
      mobileToPrincipal.remove(existingUser.mobileNumber);
      // Add new mobile number mapping
      mobileToPrincipal.add(profile.mobileNumber, caller);
    };

    let updatedUser : UserData = {
      name = profile.name;
      mobileNumber = profile.mobileNumber;
      passwordHash = existingUser.passwordHash; // Keep existing password
    };

    userData.add(caller, updatedUser);
  };

  // Required by frontend: Get any user's profile - users can view own, admins can view any
  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    // Authorization: Can only view your own profile unless you're an admin
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };

    switch (userData.get(user)) {
      case (null) { null };
      case (?userRec) {
        ?{
          name = userRec.name;
          mobileNumber = userRec.mobileNumber;
        };
      };
    };
  };

  // Helper Functions
  func generateToken(principal : Principal, mobile : Text) : SessionToken {
    let principalText = principal.toText();
    "token-" # principalText # "-" # mobile;
  };

  func getSession(token : SessionToken) : Session {
    switch (sessions.get(token)) {
      case (null) { Runtime.trap("Invalid session token") };
      case (?session) { session };
    };
  };
};
