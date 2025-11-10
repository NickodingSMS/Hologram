use hdk::prelude::*;
use hologram_integrity::LinkTypes;

#[hdk_extern]
pub fn get_all_posts(_: ()) -> ExternResult<Vec<Record>> {
    let base = Path::from("all_posts").path_entry_hash()?;

    let links = get_links(GetLinksInput {
        base_address: base.into(),
        link_type: LinkTypes::AllPosts.try_into()?,
        tag_prefix: None,
        after: None,
        before: None,
        author: None,
        get_options: GetOptions::default(),
    })?;

    let mut out = Vec::with_capacity(links.len());
    for l in links {
        if let Some(ah) = l.target.into_action_hash() {
            if let Some(rec) = get(ah, GetOptions::default())? {
                out.push(rec);
            }
        }
    }
    Ok(out)
}
