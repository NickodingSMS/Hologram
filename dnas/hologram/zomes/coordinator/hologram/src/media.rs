use hdk::prelude::*;
use hologram_integrity::{EntryTypes, MediaMetadata};

#[hdk_extern]
pub fn create_media_ref(meta: MediaMetadata) -> ExternResult<EntryHash> {
    let entry = EntryTypes::Media(meta.clone());
    let eh = hash_entry(&entry)?;
    let _ah = create_entry(entry)?;
    Ok(eh)
}
