import React, {useId, useState} from 'react';
import {agreementMoney as money} from './boligCommerceCore.js';
import {portalReplacementKey} from './boligPortalChoices.js';
import {choicePlacement, expoSubsectionGroups, sortChoiceSections} from './boligExpoSections.js';
import {isBoligPhoto} from './boligImages.js';
import './boligPortalChoices.css';

// Varenumrene er de rabatterte Yacht-flisene i Aamodthagens prosjektkatalog.
const AAMODTHAGEN_YACHT_SKUS = new Set([
  "91600", "91601", "91603", "91580", "91581", "91583", "91590", "91591", "91593",
  "91560", "91561", "91563", "91570", "91571", "91573",
]);

function ProductImage({good,caption=false}) {
 const [failed,setFailed]=useState(false);
 if(failed)return <span className="bolig-choice-image-missing">{caption?good.name+' · ':''}Bilde utilgjengelig</span>;
 if(isBoligPhoto(good.image_url))return <img src={good.image_url} alt={good.name} loading="lazy" onError={()=>setFailed(true)}/>;
 return <a href={good.image_url} target="_blank" rel="noreferrer" aria-label={`Se større bilde av ${good.name}`}><img src={good.image_url} alt={good.name} loading="lazy" onError={()=>setFailed(true)}/>{caption&&<span>{good.name}</span>}</a>;
}
export function PortalGoods({goods=[]}) {
  const groups = new Map();
  goods.forEach(g => {const key=[g.room_name,g.section_name].filter(Boolean).join(' · ') || 'Varer og arbeid';if(!groups.has(key))groups.set(key,[]);groups.get(key).push(g);});
  return <div className="bolig-choice-goods">{[...groups].map(([name,rows])=><section key={name}><h4>{name}</h4>{rows.map(g=><article key={g.key}>
    {(g.image_url?.startsWith('https://') || isBoligPhoto(g.image_url))&&<ProductImage key={g.image_url} good={g}/>}
    <div><strong>{g.name}</strong><small>{g.quantity} {g.unit}{g.sku?` · Varenr. ${g.sku}`:''}</small></div>
  </article>)}</section>)}</div>;
}
export function PortalPrices({items=[]}) {
  items = items.filter(item => !item.included_choice);
  if(!items.length)return null;
  return <dl className="bolig-choice-prices">{items.map(o=><div key={o.id}><dt>{o.name}{o.replace_key&&<small>Erstatter en vare i grunnpakken</small>}</dt><dd>{money(o.net_cents)}<small>{Number(o.deduction_cents)>0?`${money(o.price_cents)} − ${money(o.deduction_cents)} for inkludert grunnvare`:'Tillegg til grunnpakken'}</small></dd></div>)}</dl>;
}
export function PortalShopOffers({offers, onOpen}) {
  if (!offers.length) return null;
  return <div className="bolig-portal-offers bolig-choice-shop">
    {offers.map(offer => <article className="bolig-portal-event" key={offer.id}>
      <strong>{offer.snapshot?.reason || "Butikkforslag"}</strong>
      <small>Pristillegg: {money(offer.snapshot?.delta_cents)} inkl. mva.</small>
      <button type="button" onClick={() => onOpen(offer)}>Se butikkforslaget</button>
    </article>)}
  </div>;
}

function choiceSections(cards, hasShopOffers) {
  const expo = "Expo";
  const sections = new Map();
  if (hasShopOffers || cards.some(card => card.section === expo)) {
    sections.set(expo, []);
  }
  for (const card of cards) {
    if (!sections.has(card.section)) sections.set(card.section, []);
    sections.get(card.section).push(card);
  }
  if (sections.size > 1 && sections.has("")) {
    const other = sections.get("");
    sections.delete("");
    sections.set("", other);
  }
  return sections;
}

function ChoiceDisclosure({name, className, heading: Heading, count, subtitle, children}) {
  return <section aria-label={name} className={className}>
    <details className="bolig-choice-disclosure">
      <summary>
        <div className="bolig-choice-section-title"><Heading>{name}</Heading>{subtitle && <small>{subtitle}</small>}</div>
        <span className="bolig-choice-disclosure-meta">
          {count > 0 && <span className="bolig-choice-count">{count} valg</span>}
          <span className="bolig-choice-chevron" aria-hidden="true"/>
        </span>
      </summary>
      {children}
    </details>
  </section>;
}

export default function BoligPortalChoiceCards({
  data, draft, disabled, onChange, shopOffers = [], onOpenShop, showMeetingGuidance = true, renderOfferAction, expoTilesNotice,
}) {
  const baseHeading = useId();
  const upgradesHeading = useId();
  const base = data.offers.find(offer => offer.id === data.combine_base_id);
  const baseline = new Set(base?.goods.map(good => good.key) || []);
  const included = new Map();
  const chosenIds = draft.offer_ids || [];
  const paidReplacements = new Set();
  if (base) {
    for (const offer of data.offers) {
      const key = offer.included_choice_key;
      if (key) {
        if (!included.has(key)) included.set(key, []);
        included.get(key).push(offer);
      } else if (chosenIds.includes(offer.id)) {
        for (const price of offer.price_details || []) paidReplacements.add(portalReplacementKey(price));
      }
    }
  }
  const includedGroups = new Map();
  for (const good of base?.goods || []) {
    if (!included.has(good.key)) continue;
    const sectionName = good.section_name?.trim() || "";
    const tile = /\b(?:prosjekt|grunnpakke)?flis(?:er)?\b/i;
    const name = tile.test(sectionName) || tile.test(good.name)
      ? "Velg alternative grunnpakkefliser"
      : sectionName || "Inkluderte valg";
    if (!includedGroups.has(name)) includedGroups.set(name, []);
    includedGroups.get(name).push(good);
  }
  const baseGoods = (base?.goods || []).filter(good => !included.has(good.key));
  const baseImages = baseGoods.filter(good => good.image_url?.startsWith("https://")).slice(0, 4);
  const cards = data.offers.filter(offer => offer.id !== base?.id && !(base && offer.included_choice_key)).map(offer => {
    const goods = base ? offer.goods.filter(good => !baseline.has(good.key)) : offer.goods;
    const placement = choicePlacement(base ? goods.map(good => good.section_name || "") : [], true);
    return { offer, goods, ...placement };
  });
  const sections = sortChoiceSections(choiceSections(cards, shopOffers.length > 0), data.choice_section_order);
  const namedSections = sections.some(([name]) => Boolean(name));
  const {company = "", project = ""} = data.identity ?? {};
  const orveiProject = /\baamodthagen\b/i.test(project) && /\btore orvei as\b/i.test(company);
  const aamodthagenTestProject = project === "TEST – Aamodthagen · Granåsvegen 14" && company === "Expo Proffsenter";
  const showAamodthagenGuidance = orveiProject || aamodthagenTestProject;
  const hasAamodthagenTileDiscount = company === "Tore Orvei AS" && project === "Aamodthagen boligsameie";

  function renderCard({ offer, goods, section, subsection }) {
    const selected = base ? chosenIds.includes(offer.id) : draft.offer_id === offer.id;
    const showTileDiscount = hasAamodthagenTileDiscount && section === "Expo" && subsection === "Fliser"
      && goods.length === 1 && offer.title.startsWith("FlisLab Yacht ")
      && AAMODTHAGEN_YACHT_SKUS.has(String(goods[0].sku))
      && Number(offer.total_cents) > 0;
    function selectOffer() {
      const replaces = new Set((offer.price_details || []).map(portalReplacementKey));
      const replacedChoices = new Set(data.offers.filter(option => option.included_choice_key && replaces.has(option.included_choice_key)).map(option => option.id));
      const choice = base
        ? { offer_ids: selected ? chosenIds.filter(id => id !== offer.id) : [...chosenIds.filter(id => !replacedChoices.has(id)), offer.id] }
        : { offer_id: offer.id };
      onChange({ ...choice, menu_version: data.menu_version });
    }
    return <article key={offer.id} className={selected ? "selected" : ""}>
      <label className="bolig-portal-choice">
        <input type={base ? "checkbox" : "radio"} name="offer" checked={selected} disabled={disabled} onChange={selectOffer}/>
        <span>
          <strong>{offer.title}</strong>
          <span className="bolig-choice-price">{Number(offer.total_cents) === 0 ? "Inkludert uten pristillegg" : `Pristillegg: ${money(offer.total_cents)} inkl. mva.`}</span>
          {showTileDiscount && <small>Prisen er inkl. 10 % rabatt på flisen.</small>}
        </span>
      </label>
      <details><summary>Se varer · {goods.length}</summary><PortalGoods goods={goods}/><PortalPrices items={offer.price_details}/></details>
      {renderOfferAction?.(offer)}
    </article>;
  }

  const hasExpoSection = sections.some(([section]) => section === "Expo");
  const choiceList = namedSections ? sections.map(([section, items]) => {
    const isExpo = section === "Expo";
    const name = section || "Øvrige tilvalg";
    const { direct, groups } = expoSubsectionGroups(items, card => card.subsection);
    return <ChoiceDisclosure key={section} name={name} className={isExpo ? "bolig-choice-section bolig-choice-section--expo" : "bolig-choice-section"}
      heading={base ? "h4" : "h3"} count={items.length + (isExpo ? shopOffers.length : 0)}
      subtitle={isExpo ? "Varer fra Bademiljø Expo" : hasExpoSection ? "Via prosjektleder" : undefined}>
      {section === "Expo" && <PortalShopOffers offers={shopOffers} onOpen={onOpenShop}/>}
      {groups.map(group => <ChoiceDisclosure key={group.name} name={group.name} className="bolig-choice-subsection" heading={base ? "h5" : "h4"} count={group.entries.length}>
        {isExpo && group.name === "Fliser" && expoTilesNotice && <p>{expoTilesNotice}</p>}
        <div className="bolig-portal-offers">{group.entries.map(renderCard)}</div>
      </ChoiceDisclosure>)}
      {direct.length > 0 && <div className="bolig-portal-offers">{direct.map(renderCard)}</div>}
    </ChoiceDisclosure>;
  }) : <div className="bolig-portal-offers">{cards.map(renderCard)}</div>;

  return <>
    {showAamodthagenGuidance && <section className="bolig-order-guide">
      <h3>Hvem hjelper deg med tilvalgene?</h3>
      <p><strong>Tore Orvei AS</strong> hjelper deg med grunnpakken, VikingBad og tilvalg utenfor Expo-avsnittet. Ta disse spørsmålene med tilvalgsansvarlig eller prosjektleder på beboermøtet. Du kan se VikingBad-produkter i visningscontaineren.</p>
      <p><strong>Bademiljø Expo</strong> er samarbeidspartneren til Tore Orvei AS for tilvalg i Expo-avsnittet. Besøk Norges største Bademiljø-butikk for å se varene og utforske flere muligheter. Vi kan legge til andre varer fra butikken under Expo for boligen din.</p>
      <p><strong>Ta med beboerlenken til Expo.</strong> Har du lagret valg fra beboermøtet, kan vi hente dem opp og gå gjennom hva du vil endre eller legge til under Expo.</p>
    </section>}
    {base && <section className="bolig-choice-base" aria-labelledby={baseHeading}>
      <h3 className="bolig-choice-heading" id={baseHeading}>Grunnpakke</h3>
      <p><strong>Inkludert i boligen</strong> · Ingen ekstra kostnad</p>
      {base.title && base.title.trim().toLocaleLowerCase("nb") !== "grunnpakke" && <p>{base.title}</p>}
      {baseGoods.length > 0 && <details className="bolig-base-fixed-goods">
        <summary>Se grunnpakken · {baseGoods.length} {included.size ? "øvrige " : ""}varer og arbeidsposter</summary>
        {baseImages.length > 0 && <div className="bolig-choice-base-images" aria-label="Bilder fra grunnpakken">
          {baseImages.map(good => <ProductImage key={good.key + good.image_url} good={good} caption/>)}
        </div>}
        <PortalGoods goods={baseGoods}/>
      </details>}
      {[...includedGroups].map(([name, goods]) => <ChoiceDisclosure key={name} name={name} className="bolig-included-section" heading="h4" count={goods.length}>
        {goods.map(good => {
          const options = included.get(good.key);
          return <fieldset key={good.key} className="bolig-included-choices" disabled={disabled || paidReplacements.has(good.key)}>
            <legend>{good.name}</legend>
            {paidReplacements.has(good.key)
              ? <p>Du har valgt et tilvalg som erstatter denne grunnvaren.</p>
              : options.map(option => <label key={option.id} className="bolig-portal-choice">
                  <input type="radio" name={good.key} checked={chosenIds.includes(option.id)} onChange={() => {
                    const otherIds = new Set(options.map(entry => entry.id));
                    onChange({offer_ids: [...chosenIds.filter(id => !otherIds.has(id)), option.id], menu_version: data.menu_version});
                  }}/>
                  <span>{option.title}</span>
                </label>)}
          </fieldset>;
        })}
      </ChoiceDisclosure>)}
    </section>}
    {base && sections.length > 0 ? <section className="bolig-choice-upgrades" aria-labelledby={upgradesHeading}>
      <div className="bolig-choice-intro">
        <h3 className="bolig-choice-heading" id={upgradesHeading}>Tilvalg</h3>
        <p>Åpne et avsnitt for å se hvilke varer du kan legge til eller bytte til, og hva de koster.</p>
        {showMeetingGuidance && !showAamodthagenGuidance && <details>
          <summary>Trenger du hjelp med tilvalgene?</summary>
          <p><strong>Ta med beboerlenken til møtet</strong><br/>Vi kan gå gjennom varer og priser sammen med deg.</p>
          <p>Trykk på «Se varer» for detaljer og bilder. Velg ett alternativ per standardvare du vil bytte ut.</p>
        </details>}
        <p>{showMeetingGuidance
          ? <>Trykk «Se over valget» for å kontrollere varene og samlet pris. {data.direct_confirmation
            ? "Trykk deretter «Bekreft bestilling»."
            : "Trykk deretter «Send valg til gjennomgang»."}</>
          : "Trykk «Se over valget» for å kontrollere varene og samlet pris sammen med beboeren."}</p>
      </div>
      {choiceList}
    </section> : choiceList}
  </>;
}
