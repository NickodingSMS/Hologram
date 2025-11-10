use hdk::prelude::*;
use hologram_integrity::*;

/// One-parameter input; satisfies #[hdk_extern] rule.
#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct ReactionInput {
    pub target: ActionHash,   // post or comment action hash
    pub kind: String,         // e.g., "like"
}

#[hdk_extern]
pub fn add_reaction(input: ReactionInput) -> ExternResult<()> {
    // Minimal no-op for now (demo mode). Add your own entry/link if needed.
    debug!("add_reaction: {:?} -> {}", input.target, input.kind);
    Ok(())
}
