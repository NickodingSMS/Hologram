use hdk::prelude::*;
use hologram_integrity::*;

/// Create or update the caller's profile and link it from the agent.
#[hdk_extern]
pub fn create_profile(input: Profile) -> ExternResult<ActionHash> {
    let action_hash = create_entry(EntryTypes::Profile(input.clone()))?;
    let me = agent_info()?.agent_initial_pubkey;

    // Remove existing profile links
    let existing = get_links(
        GetLinksInputBuilder::try_new(me.clone(), LinkTypes::AgentProfile)?
            .build(),
    )?;

    for link in existing {
        delete_link(link.create_link_hash)?;
    }

    // Create new link to this profile
    create_link(me, action_hash.clone(), LinkTypes::AgentProfile, ())?;
    Ok(action_hash)
}

/// Update profile (alias for create_profile since we replace the link)
#[hdk_extern]
pub fn set_profile(patch: Profile) -> ExternResult<ActionHash> {
    create_profile(patch)
}

/// Get the profile for a specific agent
#[hdk_extern]
pub fn get_profile(agent: AgentPubKey) -> ExternResult<Option<Record>> {
    let links = get_links(
        GetLinksInputBuilder::try_new(agent.clone(), LinkTypes::AgentProfile)?
            .build(),
    )?;

    if let Some(link) = links.first() {
        if let Some(target_hash) = link.target.clone().into_any_dht_hash() {
            if let Some(rec) = get(target_hash, GetOptions::default())? {
                return Ok(Some(rec));
            }
        }
    }

    Ok(None)
}

/// Get agent profile (alias for get_profile for backwards compatibility)
#[hdk_extern]
pub fn get_agent_profile(agent: AgentPubKey) -> ExternResult<Option<Record>> {
    get_profile(agent)
}