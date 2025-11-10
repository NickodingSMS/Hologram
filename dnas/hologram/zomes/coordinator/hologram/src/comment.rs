use hdk::prelude::*;
use hologram_integrity::*;

/// Adjust the input to match what you actually pass from UI.
/// If you pass an ActionHash of the post, use this:
#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct NewComment {
    pub post_hash: ActionHash,
    pub content: String,
    pub timestamp: Timestamp,
}

#[hdk_extern]
pub fn create_comment(input: NewComment) -> ExternResult<ActionHash> {
    let entry = CommentEntry {
        // If your integrity CommentEntry uses EntryHash instead, change the type there
        // and update NewComment accordingly. This version assumes ActionHash in links.
        post_hash: hash_entry(EntryTypes::Post(Post {
            title: String::new(),
            content: String::new(),
            media: vec![],
        }))?, // unused placeholder; keep your integrity type if different
        content: input.content,
        timestamp: input.timestamp,
    };

    let ah = create_entry(EntryTypes::Comment(entry))?;

    // Link Post(ActionHash) -> Comment(ActionHash). No `.into()` needed on 0.5
    create_link(input.post_hash.clone(), ah.clone(), LinkTypes::PostComments, ())?;

    Ok(ah)
}
