use hdk::prelude::*;
use hologram_integrity::LinkTypes;

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct FollowInput {
    pub target: AgentPubKey,
}

#[hdk_extern]
pub fn follow(input: FollowInput) -> ExternResult<()> {
    let me = agent_info()?.agent_initial_pubkey;
    create_link(me, input.target.clone(), LinkTypes::Follow, ())?;
    Ok(())
}

#[hdk_extern]
pub fn get_following(agent: AgentPubKey) -> ExternResult<Vec<AgentPubKey>> {
    let links = get_links(GetLinksInput {
        base_address: agent.into(),
        link_type: LinkTypes::Follow.try_into()?,
        tag_prefix: None,
        after: None,
        before: None,
        author: None,
        get_options: GetOptions::default(),
    })?;

    let mut out = Vec::with_capacity(links.len());
    for l in links {
        if let Some(target_agent) = l.target.into_agent_pub_key() {
            out.push(target_agent);
        }
    }
    Ok(out)
}
