/**
 * Ověřovací kódy pro nástroje správců webu. Vkládají se do hlavičky každé stránky.
 * Vlož jen hodnotu atributu content, ne celou značku <meta>. Prázdné = značka se nevypíše.
 * Kód na webu nech i po ověření, vyhledávače ho kontrolují opakovaně.
 */
export const overeni = {
  /** Google Search Console: <meta name="google-site-verification" content="…"> */
  google: '',
  /** Seznam Webmaster: <meta name="seznam-wmt" content="…"> */
  seznam: '',
};
