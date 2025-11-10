use hdi::prelude::*;

/// --- Profile ---
#[hdk_entry_helper]
#[derive(Clone)]
pub struct Profile {
    pub handle: String,
    pub display_name: Option<String>,
    pub avatar: Option<EntryHash>,
    pub bio: Option<String>,
    pub links: Vec<String>,
}

/// --- Post ---
#[hdk_entry_helper]
#[derive(Clone, PartialEq)]
pub struct Post {
    pub title: String,
    pub content: String,
    pub media: Vec<EntryHash>,
}

/// --- Comment ---
#[hdk_entry_helper]
#[derive(Clone)]
pub struct CommentEntry {
    pub post_hash: EntryHash,
    pub content: String,
    pub timestamp: Timestamp,
}

/// --- Media metadata (inline small file optional) ---
#[hdk_entry_helper]
#[derive(Clone)]
pub struct MediaMetadata {
    pub mime_type: String,
    pub file_name: String,
    pub size_bytes: u64,
    pub is_local: bool,
    pub data_base64: Option<String>, // present only if is_local == true
}

/// --- Anchor (stable, simple) ---
#[hdk_entry_helper]
#[derive(Clone, PartialEq)]
pub struct AllPostsAnchor;

/// --- Entry types ---
#[hdk_entry_types]
#[derive(Clone)]
#[unit_enum(EntryTypesUnit)]
pub enum EntryTypes {
    Profile(Profile),
    Post(Post),
    Comment(CommentEntry),
    Media(MediaMetadata),
    AllPostsAnchor(AllPostsAnchor),
}

/// --- Link types ---
#[hdk_link_types]
pub enum LinkTypes {
    AllPosts,
    ByAuthor,
    PostComments,
    CommentUpdates,
    AgentProfile,
    Follow,
}

/// --- Validation callbacks (demo: accept all) ---
pub fn validate_create_profile(_: EntryCreationAction, _: Profile) -> ExternResult<ValidateCallbackResult> {
    Ok(ValidateCallbackResult::Valid)
}
pub fn validate_create_post(_: EntryCreationAction, _: Post) -> ExternResult<ValidateCallbackResult> {
    Ok(ValidateCallbackResult::Valid)
}
pub fn validate_create_comment(_: EntryCreationAction, _: CommentEntry) -> ExternResult<ValidateCallbackResult> {
    Ok(ValidateCallbackResult::Valid)
}
pub fn validate_create_media(_: EntryCreationAction, _: MediaMetadata) -> ExternResult<ValidateCallbackResult> {
    Ok(ValidateCallbackResult::Valid)
}
pub fn validate_create_all_posts_anchor(_: EntryCreationAction, _: AllPostsAnchor) -> ExternResult<ValidateCallbackResult> {
    Ok(ValidateCallbackResult::Valid)
}

pub fn validate_create_link_all_posts(_: CreateLink, _: AnyLinkableHash, _: AnyLinkableHash, _: LinkTag) -> ExternResult<ValidateCallbackResult> {
    Ok(ValidateCallbackResult::Valid)
}
pub fn validate_create_link_by_author(_: CreateLink, _: AnyLinkableHash, _: AnyLinkableHash, _: LinkTag) -> ExternResult<ValidateCallbackResult> {
    Ok(ValidateCallbackResult::Valid)
}
pub fn validate_create_link_post_comments(_: CreateLink, _: AnyLinkableHash, _: AnyLinkableHash, _: LinkTag) -> ExternResult<ValidateCallbackResult> {
    Ok(ValidateCallbackResult::Valid)
}
pub fn validate_create_link_comment_updates(_: CreateLink, _: AnyLinkableHash, _: AnyLinkableHash, _: LinkTag) -> ExternResult<ValidateCallbackResult> {
    Ok(ValidateCallbackResult::Valid)
}
pub fn validate_create_link_agent_profile(_: CreateLink, _: AnyLinkableHash, _: AnyLinkableHash, _: LinkTag) -> ExternResult<ValidateCallbackResult> {
    Ok(ValidateCallbackResult::Valid)
}
pub fn validate_create_link_follow(_: CreateLink, _: AnyLinkableHash, _: AnyLinkableHash, _: LinkTag) -> ExternResult<ValidateCallbackResult> {
    Ok(ValidateCallbackResult::Valid)
}
