import Set "mo:core/Set";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Iter "mo:core/Iter";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Order "mo:core/Order";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  public type Medicine = {
    id : Nat;
    user : Principal;
    name : Text;
    reminderTime : Text;
    takenToday : Bool;
    createdAt : Time.Time;
  };

  module Medicine {
    public func compare(m1 : Medicine, m2 : Medicine) : Order.Order {
      Nat.compare(m1.id, m2.id);
    };
  };

  public type UserProfile = {
    id : Principal;
    isPremium : Bool;
    voiceEnabled : Bool;
  };

  module UserProfile {
    public func compare(u1 : UserProfile, u2 : UserProfile) : Order.Order {
      Principal.compare(u1.id, u2.id);
    };
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  var nextMedicineId = 1;

  let profiles = Map.empty<Principal, UserProfile>();
  let medicines = Map.empty<Principal, Set.Set<Medicine>>();

  // Required profile functions per instructions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    profiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    profiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    let updatedProfile = {
      id = caller;
      isPremium = profile.isPremium;
      voiceEnabled = profile.voiceEnabled;
    };
    profiles.add(caller, updatedProfile);
  };

  public shared ({ caller }) func upgradeToPremium() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can upgrade to premium");
    };

    let id = caller;
    let currentProfile = switch (profiles.get(id)) {
      case (?profile) { profile };
      case (null) {
        let newProfile = {
          id;
          isPremium = false;
          voiceEnabled = false;
        };
        profiles.add(id, newProfile);
        newProfile;
      };
    };

    if (currentProfile.isPremium) {
      Runtime.trap("Profile is already premium");
    };

    let updatedProfile = {
      id;
      isPremium = true;
      voiceEnabled = currentProfile.voiceEnabled;
    };
    profiles.add(id, updatedProfile);
  };

  public shared ({ caller }) func toggleVoice() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can toggle voice");
    };

    let id = caller;
    let currentProfile = switch (profiles.get(id)) {
      case (?profile) { profile };
      case (null) {
        let newProfile = {
          id;
          isPremium = false;
          voiceEnabled = false;
        };
        profiles.add(id, newProfile);
        newProfile;
      };
    };

    let updatedProfile = {
      id;
      isPremium = currentProfile.isPremium;
      voiceEnabled = not currentProfile.voiceEnabled;
    };
    profiles.add(id, updatedProfile);
  };

  public shared ({ caller }) func addMedicine(name : Text, reminderTime : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add medicines");
    };

    let id = nextMedicineId;
    nextMedicineId += 1;
    let currentMedicines = switch (medicines.get(caller)) {
      case (?existing) { existing };
      case (null) {
        let newMedicines = Set.empty<Medicine>();
        medicines.add(caller, newMedicines);
        newMedicines;
      };
    };

    let newMedicine = {
      id;
      user = caller;
      name;
      reminderTime;
      takenToday = false;
      createdAt = Time.now();
    };

    let allMedicines = currentMedicines.toArray().concat([newMedicine]);
    let setMedicines = Set.fromArray<Medicine>(allMedicines);
    medicines.add(caller, setMedicines);
    id;
  };

  public query ({ caller }) func getMedicines() : async [Medicine] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view medicines");
    };

    switch (medicines.get(caller)) {
      case (?meds) { meds.toArray() };
      case (null) { [] };
    };
  };

  public shared ({ caller }) func markTaken(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can mark medicines as taken");
    };

    switch (medicines.get(caller)) {
      case (?meds) {
        let updatedMedicines = meds.map<Medicine, Medicine>(
          func(med) {
            if (med.id == id) {
              { id = med.id; user = med.user; name = med.name; reminderTime = med.reminderTime; takenToday = true; createdAt = med.createdAt };
            } else {
              med;
            };
          }
        );
        medicines.add(caller, updatedMedicines);
      };
      case (null) { Runtime.trap("No medicines found for user") };
    };
  };

  public shared ({ caller }) func deleteMedicine(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete medicines");
    };

    switch (medicines.get(caller)) {
      case (?meds) {
        let updatedMedicines = meds.filter(
          func(med) { med.id != id }
        );
        medicines.add(caller, updatedMedicines);
      };
      case (null) { Runtime.trap("No medicines found for user") };
    };
  };

  public shared ({ caller }) func resetAll() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can reset medicines");
    };

    switch (medicines.get(caller)) {
      case (?meds) {
        let updatedMedicines = meds.map<Medicine, Medicine>(
          func(med) {
            { id = med.id; user = med.user; name = med.name; reminderTime = med.reminderTime; takenToday = false; createdAt = med.createdAt };
          }
        );
        medicines.add(caller, updatedMedicines);
      };
      case (null) { Runtime.trap("No medicines found for user") };
    };
  };
};
