/- Abstract authorization and publication policy. Not a refinement proof of the TypeScript implementation. -/
namespace WalletPolicy

inductive Action where
  | metadata | mutate | exportKey | exportVault
  deriving DecidableEq

def allow (authenticated originAllowed : Bool) (action : Action) : Bool :=
  authenticated && originAllowed && (action != .exportKey) && (action != .exportVault)

theorem noUnauthenticated (originAllowed : Bool) (action : Action) :
    allow false originAllowed action = false := by
  cases originAllowed <;> cases action <;> decide

theorem noDisallowedOrigin (authenticated : Bool) (action : Action) :
    allow authenticated false action = false := by
  cases authenticated <;> cases action <;> decide

theorem noHttpKeyExport (authenticated originAllowed : Bool) :
    allow authenticated originAllowed .exportKey = false := by
  cases authenticated <;> cases originAllowed <;> decide

theorem noHttpVaultExport (authenticated originAllowed : Bool) :
    allow authenticated originAllowed .exportVault = false := by
  cases authenticated <;> cases originAllowed <;> decide

def publishMigration (oldAuthenticated newVerified destinationAbsent : Bool) : Bool :=
  oldAuthenticated && newVerified && destinationAbsent

theorem noUnverifiedMigration (a c : Bool) :
    publishMigration a false c = false := by cases a <;> cases c <;> decide

theorem noOverwrite (a b : Bool) :
    publishMigration a b false = false := by cases a <;> cases b <;> decide

theorem noUnauthenticatedMigration (b c : Bool) :
    publishMigration false b c = false := by cases b <;> cases c <;> decide

#print axioms noUnauthenticated
#print axioms noDisallowedOrigin
#print axioms noHttpKeyExport
#print axioms noHttpVaultExport
#print axioms noUnverifiedMigration
#print axioms noOverwrite
#print axioms noUnauthenticatedMigration
end WalletPolicy
