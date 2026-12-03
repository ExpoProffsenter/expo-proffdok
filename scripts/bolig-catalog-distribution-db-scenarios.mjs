import fs from "node:fs/promises";

export default async function ({ db, call, actor, eq, rejects, id, firm, other, manager, reader, outsider }) {
  await db.exec("reset role");
  await db.exec(await fs.readFile("supabase/migrations/20261125192900_bolig_catalog_distribution.sql", "utf8"));
  await actor(manager);

  let sequence = 2200000;
  const nextId = () => id(sequence++);
  const project = await call("create_plan", null, null, {
    request_id: nextId(),
    title: "Fordeling av pakker",
    reference: "QA-BULK",
    buildings: [{ name: "Bygg A", building_type: "multi", address: "QA 1", house_floors: 1, entrances: [{ address: "QA 1", counts: [3] }] }],
  });
  const root = project.root.id;
  const [a, b, c] = project.units.map((unit) => unit.id);
  for (const unit of project.units) {
    const latest = await call("get", root);
    await call("unit", root, latest.root.revision, {
      id: unit.id, number: unit.number, contact_name: "QA Beboer", contact_email: "qa@example.invalid",
    });
  }
  const rpc = async (query, parameters) => (await db.query(query, parameters)).rows[0].v;
  const catalog = (action = "state", revision = null, payload = {}, company = firm) =>
    rpc("select public.bolig_catalog($1,$2,$3,$4,$5) v", [company, root, action, revision, payload]);
  const batch = (action = "get", payload = {}) =>
    rpc("select public.bolig_resident_batch($1,$2,$3,$4) v", [firm, root, action, payload]);
  const portal = (unit, action = "get", payload = {}) =>
    rpc("select public.bolig_resident_portal($1,$2,$3,$4,$5) v", [firm, root, unit, action, payload]);
  const resident = (token, action = "get", payload = {}) =>
    rpc("select public.bolig_portal($1,$2,$3) v", [token, action, payload]);
  const tokens = ["a8", "b8", "c8"].map((value) => value.repeat(32));
  const line = (key, name, credit_cents) => ({ key, name, quantity: 1, unit: "stk", credit_cents });

  let state = await catalog("package", 0, { name: "Standard bad", lines: [line("servant", "Standard servant", 10000), line("grunn-10", "Standard veggflis", 225000), line("grunn-11", "Standard gulvflis", 43500)], unit_ids: [a, b] });
  const base = state.packages[0].id;
  eq(state.distribution[base], [a, b].sort(), "A catalog save persists the exact reviewed unit list");
  eq(state.distribution_units.length, 3);
  eq(state.distribution_units.every((unit) => !("contacts" in unit)), true);
  await rejects(() => catalog("package", state.revision, { name: "Overlapper", lines: [line("bad", "Annet bad", 0)], unit_ids: [a] }), "PT409");
  eq((await catalog()).packages.length, 1, "Overlap rolls back the new package and revision");
  await rejects(() => catalog("option", state.revision, { name: "Utenfor", price_cents: 20000, quantity: 1, unit: "stk", deduct_base: false, unit_ids: [id(7777)] }), "PT409");

  state = await catalog("package", state.revision, { name: "Tilpasset bad", lines: [line("bad", "Tilpasset servant", 0)], unit_ids: [c] });
  const optionPayload = { name: "Oppgradert servant", price_cents: 37000, quantity: 1, unit: "stk", replace_key: "servant", deduct_base: true };
  state = await catalog("option", state.revision, { ...optionPayload, unit_ids: [a, b] });
  const option = state.options[0].id;
  const initialBatch = await batch();
  eq(initialBatch.units.find((unit) => unit.id === a).offer_count, 2);
  eq(initialBatch.units.find((unit) => unit.id === c).offer_count, 1);
  eq((await portal(a)).portal, null, "Package setup alone does not publish links");

  await actor(outsider, other);
  await rejects(() => catalog("state", null, {}, other), "42501");
  await rejects(() => db.exec("select * from bolig_private.catalog_distribution"), "42501");
  await actor(manager);
  state = await catalog("option", state.revision, { ...optionPayload, id: option, unit_ids: [a] });
  const publish = (review, ids, replace_links = false) => ({
    request_id: nextId(), reviewed: true, replace_links,
    units: review.units.filter((unit) => ids.includes(unit.id)).map((unit) => ({
      id: unit.id, basis: unit.basis, portal_revision: unit.portal_revision, request_id: nextId(),
      token: tokens[[a, b, c].indexOf(unit.id)],
    })),
  });
  await rejects(() => batch("publish", publish(initialBatch, [a, b, c])), "PT409");
  const payload = publish(await batch(), [a, b, c]);
  eq((await batch("publish", payload)).portals.length, 3, "One batch publishes different menus");
  eq((await batch("publish", payload)).replayed, true, "Retry does not create another version");

  await db.exec("reset role");
  await db.query("update bolig_private.roots set resident_confirmation_enabled=true where id=$1", [root]);
  const anon = () => db.exec("reset role;select set_config('qa.user','',false);set role anon");
  await anon();
  const views = await Promise.all(tokens.map((token) => resident(token)));
  eq(views.map((view) => view.offers.map((offer) => offer.title)), [
    ["Standard bad", "Oppgradert servant"], ["Standard bad"], ["Tilpasset bad"],
  ]);
  eq(views[0].offers[1].total_cents, 27000, "Deduction uses the assigned standard price");
  eq(views[0].combine_base_id, views[0].offers[0].id, "The resident gets selectable add-ons automatically");
  eq(JSON.stringify(views[0]).includes("distribution_units"), false);
  const accepted = await resident(tokens[0], "confirm", {
    request_id: nextId(), menu_version: views[0].menu_version, changes_revision: views[0].changes_revision,
    offer_ids: [views[0].offers[1].id], name: "QA Beboer", confirmed: true,
  });
  eq(accepted.confirmation.snapshot.total_cents, 27000, "The new menu uses the same resident confirmation flow");

  await actor(manager);
  state = await catalog("option", state.revision, { ...optionPayload, id: option, price_cents: 50000, unit_ids: [b] });
  await rejects(async () => batch("publish", publish(await batch(), [a], true)), "PT409");
  await anon();
  eq((await resident(tokens[0])).confirmation.id, accepted.confirmation.id, "A confirmed selection is preserved");
  eq((await resident(tokens[1])).offers.length, 1, "Editing the catalog does not change an already published menu");
  await actor(manager);
  const updated = publish(await batch(), [b], true);
  updated.units[0].token = "e8".repeat(32);
  await batch("publish", updated);
  await anon();
  await rejects(() => resident(tokens[1]), "42501");
  eq((await resident(updated.units[0].token)).offers[1].total_cents, 40000, "Explicit republish picks up the edited price");
  await db.exec("reset role");
  await db.exec(await fs.readFile("supabase/migrations/20261202000000_bolig_single_choice_package.sql", "utf8"));
  await db.exec(await fs.readFile("supabase/migrations/20261202140000_bolig_included_package_choices.sql", "utf8"));
  await db.exec(await fs.readFile("supabase/migrations/20261202160000_bolig_shared_choice_capacity.sql", "utf8"));
  await db.exec(await fs.readFile("supabase/migrations/20261202163000_bolig_yacht_unit_price.sql", "utf8"));
  await actor(manager);
  await rejects(() => catalog("choice_package", state.revision, {unit_ids: [b]}), "PT409");
  state = await catalog("option", state.revision, { ...optionPayload, id: option, price_cents: 50000, unit_ids: [] });
  await rejects(() => catalog("choice_package", state.revision - 1, {unit_ids: [b]}), "PT409");
  await rejects(() => catalog("choice_package", state.revision, {unit_ids: [b, b]}), "PT409");
  await rejects(() => catalog("choice_package", state.revision, {unit_ids: [id(7777)]}), "PT409");
  const previousRevision = state.revision;
  state = await catalog("choice_package", state.revision, {unit_ids: [b]});
  eq(state.choice_package, {name: "Tilvalg", unit_ids: [b]}, "One shared package persists one audience");
  eq(state.revision, previousRevision + 1);
  eq((await catalog("choice_package", state.revision, {unit_ids: [b]})).revision, state.revision, "Saving the same audience is idempotent");
  await rejects(() => catalog("option", state.revision, {...optionPayload, id: option, unit_ids: [c]}), "PT409");
  const choice = {
    name: "Expo testvare", sku: "QA-EXPO", price_cents: 2500, quantity: 1, unit: "stk", deduct_base: false,
    sections: [{id: "expo", name: "Expo"}],
    lines: [{...line("s1", "Expo testvare", null), sku: "QA-EXPO", section_id: "expo", image_url: "https://example.invalid/expo.jpg"}],
  };
  state = await catalog("option", state.revision, choice);
  eq(state.choice_package.unit_ids, [b], "Adding an item preserves the package audience");

  state = await catalog("option", state.revision, {
    name:"QA Lys", sku:"QA-LYS", price_cents:50000, unit:"stk", quantity:1, deduct_base:false,
    sections:[{id:"electro",name:"Elektro"}],
    lines:[{...line("lys","QA Lys",null),sku:"QA-LYS",section_id:"electro"}],
  });

  for (const [surface, replace_key, quantity] of [["vegg", "grunn-10", 15], ["gulv", "grunn-11", 3]]) {
    const name = "FlisLab Yacht Anthracite 60 × 60 – " + surface;
    state = await catalog("option", state.revision, {
      name, sku: "91603", price_cents: 71910 * quantity, unit: "m²", quantity, replace_key, deduct_base: true,
      sections: [{id: "expo", name: "Expo / Fliser"}],
      lines: [{key: "flis", name, sku: "91603", quantity, unit: "m²", section_id: "expo"}],
    });
  }
  await db.exec("reset role");
  await db.query(
    "insert into bolig_private.options (root_id,name,sku,quantity,unit,price_cents) select $1,'Testvare '||x,'QA-'||x,1,'stk',1000 from generate_series(1,126) x",
    [root],
  );
  await actor(outsider, other);
  await rejects(() => catalog("choice_package", state.revision, {unit_ids: [b]}, other), "42501");
  await rejects(() => db.exec("select * from bolig_private.choice_packages"), "42501");
  await actor(manager);
  const sharedBatch = await batch();
  eq(sharedBatch.units.find((unit) => unit.id === b).offer_count, 132, "The recipient gets 131 choices in the shared package");
  eq(sharedBatch.units.find((unit) => unit.id === c).offer_count, 1, "A different home keeps its own menu");
  const sharedPublish = publish(sharedBatch, [b], true);
  sharedPublish.units[0].token = "f8".repeat(32);
  await batch("publish", sharedPublish);
  await anon();
  const sharedView = await resident(sharedPublish.units[0].token);
  eq(sharedView.offers.length, 132);
  const expo = sharedView.offers.find((offer) => offer.title === choice.name);
  eq(expo.goods.find((good) => good.sku === "QA-EXPO").section_name, "Expo");
  eq(expo.goods.find((good) => good.sku === "QA-EXPO").image_url, "https://example.invalid/expo.jpg");
  eq((await resident(tokens[2])).offers.length, 1);
  const wall = sharedView.offers.find(offer => offer.title.endsWith("– vegg"));
  const floor = sharedView.offers.find(offer => offer.title.endsWith("– gulv"));
  eq([wall.total_cents, floor.total_cents], [853650, 172230], "Yacht credits are per bathroom surface");
  const assisted = (unit, action, data, company = firm) =>
    rpc("select public.bolig_assisted_resident_order($1,$2,$3,$4,$5) v", [company, root, unit, action, data]);
  const change = {offer_id: wall.id, net_cents: 1000000, menu_version: sharedView.menu_version, changes_revision: sharedView.changes_revision};
  await actor(outsider, other);
  await rejects(() => assisted(b, "get", {}), "42501");
  await rejects(() => assisted(b, "yacht_price", change), "42501");
  await actor(manager);
  await rejects(() => assisted(b, "yacht_price", {...change, offer_id: expo.id}), "22023");
  const neighboringPortal = (await assisted(c, "get", {})).portal;
  await rejects(() => assisted(c, "yacht_price", {...change, menu_version: neighboringPortal.menu_version, changes_revision: neighboringPortal.changes_revision}), "22023");
  const adjusted = (await assisted(b, "yacht_price", change)).portal;
  eq(adjusted.offers.find(offer => offer.id === wall.id).total_cents, 1000000);
  await rejects(() => assisted(b, "yacht_price", change), "PT409");
  await db.exec("reset role");
  await db.query("insert into bolig_private.shop_staff_access(root_id,user_id,expires_at,created_by) values($1,$2,now()+interval '1 day',$3)", [root, outsider, manager]);
  await actor(outsider, other);
  eq((await assisted(b, "yacht_price", {...change, offer_id: floor.id, net_cents: 200000, menu_version: adjusted.menu_version})).portal.offers.find(offer => offer.id === floor.id).total_cents, 200000);
  await actor(manager);
  await db.exec("reset role");
  await db.exec(await fs.readFile("supabase/migrations/20261202220000_bolig_shop_unit_choices.sql", "utf8"));
  await db.exec(await fs.readFile("supabase/migrations/20261202221000_bolig_shop_choice_photos.sql", "utf8"));
  await db.exec(await fs.readFile("supabase/migrations/20261203200000_bolig_shared_choice_drafts.sql","utf8"));
  await db.exec(await fs.readFile("supabase/migrations/20261203201000_bolig_choice_deadline_reminders.sql","utf8"));
  await db.exec(await fs.readFile("supabase/migrations/20261203202000_bolig_project_assisted_choice_sections.sql", "utf8"));
  await db.exec(await fs.readFile("supabase/migrations/20261203203000_bolig_shared_resident_assistance.sql", "utf8"));
  await actor(manager);
  const workshop = await catalog();
  const beforeOptions = workshop.options;
  const managerAccess = await assisted(b, "get", {});
  eq(managerAccess.shop_choice_sections.includes("Elektro"),true);
  eq(managerAccess.shop_choice_sections.includes("Øvrige tilvalg"),true);
  const current = managerAccess.portal;
  const custom = {request_id: nextId(), menu_version: current.menu_version, changes_revision: current.changes_revision,
    name: "Ekstra håndkletørker", section_name: "Expo / Fliser", sku: "QA-STORE", unit: "stk", quantity: 2, price_cents: 10000, installation_cents: 5000, image_url: "data:image/jpeg;base64,/9j/2Q=="};
  await actor(outsider, other);
  await rejects(() => assisted(c, "add_shop_choice", custom), "PT409");
  await actor(outsider, other);
  eq((await assisted(b,"get",{})).shop_choice_sections,managerAccess.shop_choice_sections,"Store staff use the same published sections as the project manager");
  await rejects(() => assisted(b, "add_shop_choice", {...custom, menu_version: current.menu_version-1}), "PT409");
  await rejects(() => assisted(b, "add_shop_choice", {...custom, image_url: "data:image/svg+xml;base64,PHN2Zz4="}), "22023");
  await rejects(() => assisted(b, "add_shop_choice", {...custom, image_url: custom.image_url + "A".repeat(120000)}), "22023");
  const withNew = (await assisted(b, "add_shop_choice", custom)).portal;
  eq(withNew.menu_version, current.menu_version+1);
  const offered = withNew.offers.find(offer => offer.id===custom.request_id);
  eq(offered.total_cents,25000);
  eq(offered.goods.filter(good=>good.section_name===custom.section_name).map(good=>good.name),[custom.name,"Montering av "+custom.name]);
  eq((await assisted(b, "add_shop_choice", custom)).portal.menu_version,withNew.menu_version,"Lost response retry does not duplicate or advance the menu");
  await rejects(() => assisted(b, "add_shop_choice", {...custom,price_cents:1}), "PT409");
  await anon();
  const sameLink = await resident(sharedPublish.units[0].token);
  eq(sameLink.confirmation,null,"Publishing a shop choice never selects or confirms it for the resident");
  const residentGood = sameLink.offers.find(offer => offer.id===custom.request_id).goods.find(good => good.sku===custom.sku);
  eq(residentGood.image_url,custom.image_url,"Existing resident link gets the uploaded image");
  eq((await resident(tokens[2])).offers.some(offer => offer.id===custom.request_id),false);
  await actor(manager);
  eq((await catalog()).options,beforeOptions,"Store choice never alters the shared catalog");
  const managerItem={...custom,request_id:nextId(),name:"Ekstra vegglampe",sku:"QA-LYS-MANAGER",section_name:"Elektro",menu_version:withNew.menu_version};
  await rejects(() => assisted(b,"add_shop_choice",{...managerItem,section_name:"Ukatalogisert avsnitt"}),"22023");
  const withElectrical=(await assisted(b,"add_shop_choice",managerItem)).portal;
  eq(withElectrical.offers.find(o=>o.id===managerItem.request_id).goods.some(g=>g.sku===managerItem.sku&&g.section_name==="Elektro"),true);
  await actor(outsider, other);
  const storeItem={...managerItem,request_id:nextId(),sku:"QA-LYS-STORE",menu_version:withElectrical.menu_version};
  const withStoreItem=(await assisted(b,"add_shop_choice",storeItem)).portal;
  eq(withStoreItem.offers.find(o=>o.id===storeItem.request_id).goods.some(g=>g.sku===storeItem.sku&&g.section_name==="Elektro"),true);
  await actor(reader);
  await rejects(() => assisted(b,"get",{}),"42501");
  await db.exec("reset role");
  const roleBeforeAssistance = (await db.query("select access_role from bolig_private.member_access where company_id=$1 and user_id=$2",[firm,reader])).rows[0].access_role;
  await db.query("update bolig_private.member_access set access_role='reader' where company_id=$1 and user_id=$2",[firm,reader]);
  const readerProfile = (await db.query('select deactivated from public.profiles where id=$1',[reader])).rows[0];
  await db.query('update public.profiles set deactivated=false where id=$1',[reader]);
  await actor(reader);
  eq((await assisted(b,"get",{})).shop_choice_sections,managerAccess.shop_choice_sections);
  await rejects(() => portal(b,"preview"),"42501");
  const readerItem={...managerItem,request_id:nextId(),sku:"QA-LYS-READER",menu_version:withStoreItem.menu_version};
  await assisted(b,"add_shop_choice",readerItem);
  await db.exec("reset role");
  await db.query("update bolig_private.member_access set access_role=$3 where company_id=$1 and user_id=$2",[firm,reader,roleBeforeAssistance]);
  await db.query("update public.profiles set deactivated=$2 where id=$1",[reader,readerProfile.deactivated]);
  await db.exec(await fs.readFile("supabase/migrations/20261203212500_bolig_assisted_choice_subsections.sql", "utf8"));
  await actor(outsider,other);
  const openMenu = (await assisted(b,"get",{})).portal;
  const sectionItem={...custom,request_id:nextId(),sku:"QA-KNAGG",name:"Knagg i messing",
    menu_version:openMenu.menu_version,section_name:"Expo / Knagger og tilbehør",new_shop_subsection:true};
  await rejects(() => assisted(b,"add_shop_choice",{...sectionItem,new_shop_subsection:false}),"22023");
  await rejects(() => assisted(b,"add_shop_choice",{...sectionItem,section_name:"Annen leverandør / Knagger"}),"22023");
  await rejects(() => assisted(b,"add_shop_choice",{...sectionItem,section_name:"Expo / Fliser / Nye"}),"22023");
  const withSection=await assisted(b,"add_shop_choice",sectionItem);
  eq(withSection.shop_choice_sections.includes(sectionItem.section_name),true,"A new subsection is reusable on the same dwelling");
  await assisted(b,"add_shop_choice",{...sectionItem,request_id:nextId(),section_name:"Elektro / Belysning",
    sku:"QA-BELYSNING",menu_version:withSection.portal.menu_version});
  await anon();
  const withResidentSection=await resident(sharedPublish.units[0].token);
  eq(withResidentSection.offers.find(o=>o.id===sectionItem.request_id).goods.some(g=>g.sku===sectionItem.sku && g.section_name===sectionItem.section_name),true);
  eq((await resident(tokens[2])).offers.some(o=>o.id===sectionItem.request_id),false,"New subsection cannot leak to another dwelling");
  await actor(manager);
  const reissue = publish(await batch(), [b], true);
  reissue.units[0].token = "e9".repeat(32);
  await batch("publish", reissue);
  await anon();
  const reissued = await resident(reissue.units[0].token);
  eq(reissued.offers.find(offer=>offer.id===custom.request_id).total_cents,25000,"Staff choice survives republishing");
  eq(reissued.offers.find(o=>o.id===managerItem.request_id).total_cents,25000,"Resident gets the manager's dwelling-specific choice");
  eq((await resident(tokens[2])).offers.some(o=>o.id===managerItem.request_id),false,"The item does not leak to a different dwelling");
  eq(reissued.offers.find(o=>o.id===readerItem.request_id).total_cents,25000,"Resident gets the reader's dwelling-specific choice");
  eq((await resident(tokens[2])).offers.some(o=>o.id===readerItem.request_id),false);
  const reissuedTiles = reissued.offers.filter(offer => offer.title.startsWith("FlisLab Yacht"));
  eq(reissuedTiles.map(offer => offer.total_cents).sort(), [1000000, 200000], "Both adjusted prices survive a new link");
  eq((await resident(tokens[2])).offers.length, 1, "Yacht edits only apply to the selected dwelling");
  const residentToken = reissue.units[0].token;
  const savedDraft = {request_id: nextId(), menu_version:reissued.menu_version, changes_revision:reissued.changes_revision,
    offer_ids:[custom.request_id],draft_revision:null};
  await rejects(() => resident(residentToken,"save_choice_draft",{...savedDraft,offer_ids:[nextId()]}),"22023");
  const residentDraft = await resident(residentToken,"save_choice_draft",savedDraft);
  eq(residentDraft.choice_draft.offer_ids,[custom.request_id]);
  eq(residentDraft.confirmation,null,"A saved draft is not an order");
  eq(residentDraft.confirmation_mail,[],"A saved draft does not queue receipts");
  await actor(outsider,other);
  eq((await assisted(b,"get",{})).portal.choice_draft,residentDraft.choice_draft,"Staff sees resident selections");
  const assistedDraft={...savedDraft,request_id:nextId(),draft_revision:savedDraft.request_id,offer_ids:reissuedTiles.map(x=>x.id)};
  await assisted(b,"save_choice_draft",assistedDraft);
  await anon();
  eq((await resident(residentToken)).choice_draft.offer_ids,assistedDraft.offer_ids,"Same link sees the shop's saved choices");
  eq((await resident(tokens[2])).choice_draft,null,"Another dwelling cannot read the draft");
  await rejects(() => resident(residentToken,"save_choice_draft",{...savedDraft,request_id:nextId()}),"PT409");
  await rejects(() => resident(residentToken,"confirm",{...savedDraft,request_id:nextId(),name:"QA Beboer",confirmed:true}),"PT409");
  await db.exec("reset role");
  await db.query("update bolig_private.roots set choice_deadline_reminders=true where id=$1",[root]);
  await db.query("update bolig_private.confirmation_mail_settings set enabled=true,enabled_since=now()-interval '1 day',test_root=$1,test_recipient='qa-reminder@example.invalid'",[root]);
  await db.query("update bolig_private.units set choice_deadline=(now() at time zone 'Europe/Oslo')::date+2 where id=$1",[b]);
  await db.query("update bolig_private.roots set choice_deadline_time='00:00' where id=$1",[root]);
  const reminder = await rpc("select bolig_private.reserve_choice_deadline_reminder() v",[]);
  eq(reminder.kind,"choice_deadline");
  eq(reminder.to,"qa-reminder@example.invalid");
  eq(await rpc("select public.bolig_confirmation_worker_validate($1,$2) v",[reminder.id,reminder.attempt]),true);
  eq(await rpc("select public.bolig_confirmation_worker_finish($1,$2,true) v",[reminder.id,reminder.attempt]),true);
  eq(await rpc("select bolig_private.reserve_choice_deadline_reminder() v",[]),null,"Reminder sends once per deadline");
  await db.query("update bolig_private.confirmation_mail_settings set enabled=false");
  await anon();
  const sharedAcceptance = await resident(reissue.units[0].token, "confirm", {
    request_id: nextId(), menu_version: reissued.menu_version, changes_revision: reissued.changes_revision,
    offer_ids: [...reissuedTiles.map(offer => offer.id), custom.request_id, reissued.offers.find(offer => offer.title === choice.name).id, ...reissued.offers.filter((offer) => offer.title.startsWith("Testvare ")).slice(0, 12).map(offer => offer.id)],
    name: "QA Beboer", confirmed: true, draft_revision: assistedDraft.request_id,
  });
  eq(sharedAcceptance.choice_draft,null,"Confirmation closes the working draft");
  eq(sharedAcceptance.confirmation.snapshot.total_cents, 1239500, "Separate prices and more than 12 selections in one package");
  eq(sharedAcceptance.confirmation.snapshot.goods.filter(good => good.sku === "91603").map(good => good.quantity).sort(), [15, 3], "The same SKU stays separate for wall and floor");
  await actor(manager);
  const managerConfirmation = (await portal(b)).portal.confirmation;
  eq(managerConfirmation.snapshot.total_cents,1239500,"Project manager sees the confirmed price incl. VAT");
  eq(managerConfirmation.snapshot.goods.find(good=>good.sku===custom.sku).image_url,custom.image_url);
  eq(managerConfirmation.snapshot.price_details.find(line=>line.name===custom.name).net_cents,25000);
  const sheet = await rpc("select public.bolig_work_order($1,$2,$3) v",[firm,root,b]);
  eq(sheet.confirmed,true);
  eq(sheet.goods.find(good=>good.sku===custom.sku).quantity,2);
  eq(sheet.goods.find(good=>good.sku===custom.sku).image_url,custom.image_url);
  eq(sheet.goods.find(good=>good.name==="Montering av "+custom.name).quantity,1);
  const draftRpc = (action, revision, choiceRevision, payload) =>
    rpc("select public.bolig_order_draft($1,$2,$3,$4,$5,$6,$7) v",[firm,root,b,action,revision,choiceRevision,payload]);
  const orderBasis = (await draftRpc("get",null,null,{})).selection;
  const position = orderBasis.snapshot.goods.findIndex(good=>good.sku===custom.sku);
  const draftOrder = await draftRpc("save",0,orderBasis.revision,{selected_positions:[position]});
  eq(draftOrder.draft.snapshot.goods.map(good=>[good.sku,good.quantity]),[[custom.sku,2]],"Purchase order draft draws from the accepted selection");
  await rejects(() => assisted(b, "yacht_price", change), "PT409");
  await rejects(() => assisted(b, "add_shop_choice", {...custom,request_id:nextId()}), "PT409");

  await db.exec("reset role");
  await db.exec(await fs.readFile("supabase/migrations/20261202190000_bolig_project_documents_catalog_delete.sql", "utf8"));
  await db.exec(await fs.readFile("supabase/migrations/20261202193000_bolig_choice_section_order.sql", "utf8"));
  await db.exec(await fs.readFile("supabase/migrations/20261202203000_bolig_project_document_10mb.sql", "utf8"));
  await actor(manager);
  const previous = await catalog();
  eq(previous.choice_section_order, []);
  const order = ["Elektro", "Expo", "Øvrige tilvalg"];
  await rejects(() => catalog("section_order",previous.revision,{order:["Expo","Expo"],order_revision:0}),"22023");
  await actor(outsider,other);
  await rejects(() => catalog("section_order",previous.revision,{order,order_revision:0},other),"42501");
  await actor(manager);
  const ordered = await catalog("section_order",previous.revision,{order,order_revision:0});
  eq(ordered.revision,previous.revision,"Display order does not invalidate catalog drafts");
  eq(ordered.choice_section_order,order);
  eq(ordered.choice_section_order_revision,1);
  await rejects(() => catalog("section_order",previous.revision,{order:["Expo","Elektro"],order_revision:0}),"PT409");
  await anon();
  const menuAfterReorder = await resident(reissue.units[0].token);
  eq(menuAfterReorder.choice_section_order,order,"Existing resident link gets the display order");
  eq(menuAfterReorder.menu_version,reissued.menu_version);
  eq(menuAfterReorder.confirmation.snapshot.total_cents,1239500);
  eq((await resident(tokens[2])).choice_section_order,[],"Unassigned housing menu keeps its established behavior");
  const documentRpc = (action, documentId, title, pdf, company = firm) =>
    rpc("select public.bolig_project_resident_documents($1,$2,$3,$4,$5,$6) v", [company, root, action, documentId, title, pdf]);
  const pdf = Buffer.from("%PDF-1.4\n synthetic document").toString("base64");
  const documentId = nextId();
  await actor(outsider, other);
  await rejects(() => documentRpc("publish", documentId, "Brev til beboere", pdf, other), "42501");
  await actor(manager);
  const maxDocumentId = nextId();
  const maxBytes = 10 * 1024 * 1024;
  const boundaryDocument = bytes => rpc(`
    select public.bolig_project_resident_documents($1,$2,'publish',$3,'PDF ved grensen',
      replace(encode(convert_to('%PDF-1.4','UTF8') || decode(repeat('20',$4 - 8),'hex'),'base64'),chr(10),'')) v
  `, [firm, root, maxDocumentId, bytes]);
  await rejects(() => boundaryDocument(maxBytes + 1), "22023");
  eq((await boundaryDocument(maxBytes)).documents.map(doc => doc.id), [maxDocumentId]);
  await documentRpc("remove", maxDocumentId);
  await rejects(() => documentRpc("publish", documentId, "Brev til beboere", Buffer.from("not a PDF").toString("base64")), "22023");
  const docs = await documentRpc("publish", documentId, "Brev til beboere", pdf);
  eq(docs.documents.map(doc => doc.id), [documentId]);
  eq((await documentRpc("publish", documentId, "Brev til beboere", pdf)).documents.length, 1, "Upload retry is idempotent");
  await anon();
  for (const token of [reissue.units[0].token, tokens[2]]) {
    const view = await resident(token);
    eq(view.project_documents.map(doc => doc.id), [documentId], "One project document works on two existing links");
    eq(view.project_documents[0].pdf, undefined, "Portal state only includes metadata");
    eq((await rpc("select public.bolig_resident_project_document($1,$2) v", [token, documentId])).pdf, pdf);
  }
  await rejects(() => rpc("select public.bolig_resident_project_document($1,$2) v", ["ff".repeat(32), documentId]), "42501");
  await actor(manager);
  eq((await documentRpc("remove", documentId)).documents.length, 0);
  await anon();
  eq((await resident(tokens[2])).project_documents, []);
  await rejects(() => rpc("select public.bolig_resident_project_document($1,$2) v", [tokens[2], documentId]), "42501");

  await actor(manager);
  state = await catalog();
  const includedPackage = state.packages.find(entry => entry.id === base);
  const remainingLines = includedPackage.lines.filter(line => line.key!=="servant");
  await rejects(() => catalog("package", state.revision, {...includedPackage, lines:remainingLines}), "22023");
  await rejects(() => catalog("delete_option", state.revision - 1, {id:option}), "PT409");
  state = await catalog("delete_option", state.revision, {id:option});
  eq(state.options.some(entry => entry.id===option), false, "Deleted option is absent even from hidden items");
  state = await catalog("package", state.revision, {...includedPackage, lines:remainingLines});
  eq(state.packages.find(entry => entry.id===base).lines.some(line => line.key==="servant"), false);
  await anon();
  eq((await resident(tokens[0])).confirmation.snapshot.total_cents, 27000, "An already confirmed option survives catalog deletion");
  await db.exec("reset role");
  await db.exec(await fs.readFile("supabase/migrations/20261203204000_bolig_resident_choice_sheet.sql", "utf8"));
  await actor(manager);
  const printPortal = (company, projectId, unitId, action = "choice_sheet") =>
    rpc("select public.bolig_resident_portal($1,$2,$3,$4,'{}') v", [company, projectId, unitId, action]);
  const publishedSheet = (await printPortal(firm, root, b)).sheet;
  eq(publishedSheet.offers.map(o => [o.title, o.total_cents]),
    menuAfterReorder.offers.map(o => [o.title, o.total_cents]), "Paper uses the approved published prices and store additions");
  eq(publishedSheet.choice_section_order, order);
  eq(Object.keys(publishedSheet).sort(), ["address","choice_section_order","combine_base_id","deadline","number","offers","project"]);

  const paper = await call("create_plan", null, null, {
    request_id: nextId(), title: "Papirvalg uten e-post eller lenke", reference: "QA-PAPER",
    buildings: [{name:"Bygg B", building_type:"multi", address:"QA 2", house_floors:1,
      entrances:[{address:"QA 2",counts:[1]}]}],
  });
  const paperRoot = paper.root.id;
  const paperUnit = paper.units[0].id;
  const paperCatalog = (action, revision, input) =>
    rpc("select public.bolig_catalog($1,$2,$3,$4,$5) v", [firm,paperRoot,action,revision,input]);
  const paperBase = await paperCatalog("package", 0, {name:"Grunnpakke på papir",
    lines:[{...line("grunn-10","Standard veggflis",225000),included_choices:["Vegg A","Vegg B"]}],
    unit_ids:[paperUnit]});
  const withOption = await paperCatalog("option", paperBase.revision, {name:"Tilvalgsflis",
    price_cents:305000,quantity:1,unit:"stk",replace_key:"grunn-10",deduct_base:true});
  await paperCatalog("choice_package", withOption.revision, {unit_ids:[paperUnit]});
  const paperView = (await printPortal(firm,paperRoot,paperUnit)).sheet;
  eq(paperView.address,"QA 2");
  eq(paperView.offers.map(o=>[o.title,o.total_cents]), [["Grunnpakke på papir",0],["Vegg A",0],["Vegg B",0],["Tilvalgsflis",80000]]);
  eq(paperView.offers.filter(o=>o.included_choice_key).length,2);
  eq((await printPortal(firm,paperRoot,paperUnit,"get")).portal,null,"Printing makes no portal, invitation or draft");
  await db.exec("reset role");
  await db.query("update bolig_private.member_access set access_role='reader' where company_id=$1 and user_id=$2",[firm,reader]);
  await db.query("update public.profiles set deactivated=false where id=$1",[reader]);
  await actor(reader);
  eq((await printPortal(firm,paperRoot,paperUnit)).sheet.offers.map(o=>o.title),paperView.offers.map(o=>o.title));
  await rejects(() => printPortal(firm,paperRoot,b), "42501");
  await actor(outsider,other);
  await rejects(() => printPortal(other,paperRoot,paperUnit), "42501");
  await anon();
  await rejects(() => printPortal(firm,paperRoot,paperUnit), "42501");
  await db.exec("reset role");
  await db.query("update bolig_private.member_access set access_role=$3 where company_id=$1 and user_id=$2",[firm,reader,roleBeforeAssistance]);
  await db.query("update public.profiles set deactivated=$2 where id=$1",[reader,readerProfile.deactivated]);
  await db.exec(await fs.readFile("supabase/migrations/20261203205000_bolig_resident_portal_lifetime.sql","utf8"));
  await db.exec(await fs.readFile("supabase/migrations/20261203210000_bolig_resident_portal_default_90.sql","utf8"));
  await actor(manager);
  const newAccess = await printPortal(firm,paperRoot,paperUnit,"get");
  const daysUntil = timestamp => Math.round((Date.parse(timestamp) - Date.now()) / 86400000);
  eq(newAccess.link_handover_date,null);
  eq(daysUntil(newAccess.new_link_expires_at),90,"Manager preview defaults to 90 days without a handover date");
  const latestPaper = await call("get",paperRoot);
  await call("unit",paperRoot,latestPaper.root.revision,{
    id:paperUnit,number:paper.units[0].number,contact_name:"QA Beboer",contact_email:"qa@example.invalid",
  });
  const readyPaper = await printPortal(firm,paperRoot,paperUnit,"get");
  const paperToken = "7b".repeat(32);
  const publishedPaper = await rpc("select public.bolig_resident_portal($1,$2,$3,'publish',$4) v",
    [firm,paperRoot,paperUnit,{request_id:nextId(),revision:readyPaper.revision,token:paperToken,reviewed:true}]);
  eq(daysUntil(publishedPaper.portal.expires_at),90,"Actual publication applies the same no-handover default");
  await publicLinkLifetime();
  await actor(manager);

  async function publicLinkLifetime() {
    const instant = value => new Date(value).toISOString();
    const stored = async unit => (await db.query(
      "select expires_at,token_hash,revoked from bolig_private.resident_portals where unit_id=$1",[unit]
    )).rows[0];
    const milestone = nextId();
    await db.exec("reset role");
    const before = await stored(c);
    const bBefore = await stored(b);
    const date = (await db.query("select (current_date+90)::text d")).rows[0].d;
    const expected = async days => instant((await db.query(
      "select (($1::date+$2::int)::timestamp at time zone 'Europe/Oslo') d",[date,days]
    )).rows[0].d);
    await db.query(`insert into bolig_private.progress_tasks(id,root_id,unit_id,title,owner_id,planned_start,planned_end,status)
      values($1,$2,$3,'Overtagelse og låsbytte kl. 8-10',$4,$5,$5,'planned')`,
      [milestone,root,c,manager,date]);
    eq(instant((await stored(c)).expires_at),await expected(8),"Known handover holds the link open through seven calendar days");
    eq((await stored(c)).token_hash,before.token_hash,"A changed handover does not rotate the current link");
    eq(instant((await stored(b)).expires_at),instant(bBefore.expires_at),"A changed handover affects only its unit");
    await actor(manager);
    const withHandover = await printPortal(firm,root,c,"get");
    eq(withHandover.link_handover_date,date,"Manager preview reports the handover date used by publication");
    eq(instant(withHandover.new_link_expires_at),await expected(8));
    await db.exec("reset role");
    await db.query("update bolig_private.progress_tasks set planned_end=planned_end+14 where id=$1",[milestone]);
    eq(instant((await stored(c)).expires_at),await expected(22),"Postponement extends the live link");
    await db.query("update bolig_private.progress_tasks set planned_end=planned_end-7 where id=$1",[milestone]);
    eq(instant((await stored(c)).expires_at),await expected(22),"Moving the plan earlier does not shorten existing access");

    const validSession = await db.query("select id,actor_id,actor_session_id,expires_at from app_support_private.sessions where target_user_id=$1 limit 1",[manager]);
    const support = validSession.rows[0];
    eq(Boolean(support),true,"Fixture has an existing validated support session");
    await db.query("update app_support_private.sessions set expires_at=now()+interval '1 hour' where id=$1",[support.id]);
    await db.query("select set_config('app.support.session_id',$1,false),set_config('app.support.actor_id',$2,false),set_config('request.jwt.claims',$3,false)",
      [support.id,support.actor_id,JSON.stringify({session_id:support.actor_session_id})]);
    await actor(manager);
    const help = await assisted(b,"get",{});
    eq(help.read_only,true);
    eq(help.portal.offers.length>0,true);
    for (const action of ["confirm","save_choice_draft","yacht_price","add_shop_choice"])
      await rejects(()=>assisted(b,action,{}),"42501");
    await db.exec("reset role");
    await db.query("update app_support_private.sessions set expires_at=$2 where id=$1",[support.id,support.expires_at]);
    await actor(manager);
    await rejects(()=>assisted(b,"get",{}),"42501");
    await db.exec("reset role;select set_config('app.support.session_id','',false),set_config('app.support.actor_id','',false),set_config('request.jwt.claims','{}',false)");
    await actor(manager);
    eq((await assisted(b,"get",{})).read_only,false);

    const existing = await printPortal(firm,root,c,"get");
    const newToken = "7a".repeat(32);
    const renewed = await rpc("select public.bolig_resident_portal($1,$2,$3,'publish',$4) v",
      [firm,root,c,{request_id:nextId(),revision:existing.revision,token:newToken,reviewed:true}]);
    eq(instant(renewed.portal.expires_at),await expected(22),"Renewal does not shorten a previously extended link");
    await anon();
    await rejects(()=>resident(tokens[2]),"42501");
    eq(instant((await resident(newToken)).expires_at),await expected(22));
    await db.exec("reset role");
    await db.query("update bolig_private.progress_tasks set archived=true where id=$1",[milestone]);
    await db.query("update bolig_private.resident_portals set expires_at=now()+interval '2 days' where unit_id=$1",[c]);
    await db.query("insert into bolig_private.handover_states(root_id,scope_id,record) values($1,$2,jsonb_build_object('date',current_date::text))",[root,c]);
    const actualExpiry=instant((await db.query("select ((current_date+8)::timestamp at time zone 'Europe/Oslo') d")).rows[0].d);
    eq(instant((await stored(c)).expires_at),actualExpiry,"Actual handover gives seven full calendar days from that date");
    await db.query("update bolig_private.units set choice_deadline=current_date+45 where id=$1",[c]);
    eq(new Date((await stored(c)).expires_at)>new Date(actualExpiry),true,"A longer order deadline also extends access");
    await db.query("update bolig_private.resident_portals set revoked=true, expires_at=now()-interval '1 day' where unit_id=$1",[c]);
    const inactive=await stored(c);
    await db.query("update bolig_private.progress_tasks set archived=false,planned_end=planned_end+15 where id=$1",[milestone]);
    eq(instant((await stored(c)).expires_at),instant(inactive.expires_at),"A plan change cannot reopen a revoked link");
  }
}
