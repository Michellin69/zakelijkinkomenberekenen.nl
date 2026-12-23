/* Selecteert de inhoud bij het aanklikken, zodat typen het oude bedrag vervangt.
   Bij de eerste klik mag het loslaten van de muis die selectie niet opheffen;
   een tweede klik zet de cursor gewoon op zijn plek. */
export const overtypen = {
  onMouseDown: (e) => { if (document.activeElement !== e.currentTarget) e.currentTarget.dataset.net = "1"; },
  onFocus: (e) => e.currentTarget.select(),
  onMouseUp: (e) => { if (e.currentTarget.dataset.net) { delete e.currentTarget.dataset.net; e.preventDefault(); e.currentTarget.select(); } },
};
