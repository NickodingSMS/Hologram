use hdk::prelude::*;
use hologram_integrity::{EntryTypes, Post, AllPostsAnchor, LinkTypes};

#[hdk_extern]
pub fn create_post(post: Post) -> ExternResult<ActionHash> {
    // Create the post entry
    let post_ah = create_entry(EntryTypes::Post(post.clone()))?;

    // Anchor so we can query later
    let anchor = EntryTypes::AllPostsAnchor(AllPostsAnchor);
    let anchor_ah = create_entry(anchor.clone())?;
    let anchor_eh = hash_entry(anchor)?;

    // Link from anchor to post
    create_link(anchor_eh, post_ah.clone(), LinkTypes::AllPosts, ())?;

    Ok(post_ah)
}

#[hdk_extern]
pub fn get_all_posts(_: ()) -> ExternResult<Vec<Record>> {
    let anchor_eh = hash_entry(EntryTypes::AllPostsAnchor(AllPostsAnchor))?;
    let links = get_links(GetLinksInputBuilder::try_new(anchor_eh, LinkTypes::AllPosts)?.build())?;
    let mut out = vec![];
    for l in links {
        if let Some(action_hash) = l.target.into_action_hash() {
            if let Ok(Some(record)) = get(action_hash, GetOptions::default()) {
                out.push(record);
            }
        }
    }
    Ok(out)
}
