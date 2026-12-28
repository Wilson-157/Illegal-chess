(() => {
  "use strict";
  const currencies = {
    MY:{code:"MYR",name:"Malaysian ringgit",rate:4.20},
    US:{code:"USD",name:"US dollar",rate:1},
    GB:{code:"GBP",name:"British pound",rate:0.79},
    IE:{code:"EUR",name:"Euro",rate:0.92}, DE:{code:"EUR",name:"Euro",rate:0.92},
    FR:{code:"EUR",name:"Euro",rate:0.92}, ES:{code:"EUR",name:"Euro",rate:0.92},
    IT:{code:"EUR",name:"Euro",rate:0.92}, NL:{code:"EUR",name:"Euro",rate:0.92},
    BE:{code:"EUR",name:"Euro",rate:0.92}, AT:{code:"EUR",name:"Euro",rate:0.92},
    PT:{code:"EUR",name:"Euro",rate:0.92}, FI:{code:"EUR",name:"Euro",rate:0.92},
    AU:{code:"AUD",name:"Australian dollar",rate:1.52},
    CA:{code:"CAD",name:"Canadian dollar",rate:1.43},
    SG:{code:"SGD",name:"Singapore dollar",rate:1.35},
    IN:{code:"INR",name:"Indian rupee",rate:83.5},
    JP:{code:"JPY",name:"Japanese yen",rate:150},
    CN:{code:"CNY",name:"Chinese yuan",rate:7.2},
    ID:{code:"IDR",name:"Indonesian rupiah",rate:15600},
    TH:{code:"THB",name:"Thai baht",rate:35.5},
    PH:{code:"PHP",name:"Philippine peso",rate:56},
    BR:{code:"BRL",name:"Brazilian real",rate:5},
    MX:{code:"MXN",name:"Mexican peso",rate:17.1},
    NZ:{code:"NZD",name:"New Zealand dollar",rate:1.65},
    CH:{code:"CHF",name:"Swiss franc",rate:0.88},
    ZA:{code:"ZAR",name:"South African rand",rate:18.5},
    KR:{code:"KRW",name:"South Korean won",rate:1380},
    AE:{code:"AED",name:"UAE dirham",rate:3.67},
    SA:{code:"SAR",name:"Saudi riyal",rate:3.75},
    TR:{code:"TRY",name:"Turkish lira",rate:32.5},
    VN:{code:"VND",name:"Vietnamese dong",rate:25400},
    PK:{code:"PKR",name:"Pakistani rupee",rate:278},
    BD:{code:"BDT",name:"Bangladeshi taka",rate:117},
    NG:{code:"NGN",name:"Nigerian naira",rate:1500},
    KE:{code:"KES",name:"Kenyan shilling",rate:129},
    HK:{code:"HKD",name:"Hong Kong dollar",rate:7.8},
    TW:{code:"TWD",name:"New Taiwan dollar",rate:32}
  };
  const regionFromLocale = () => {
    try {
      const locale = new Intl.Locale(navigator.language);
      return (locale.region || "US").toUpperCase();
    } catch (_) { return "US"; }
  };
  const currencyFor = country => currencies[country] || {code:"USD",name:"US dollar",rate:1};
  const format = (usd, country) => {
    const item = currencyFor(country);
    const amount = usd * item.rate;
    return new Intl.NumberFormat(undefined, {
      style:"currency", currency:item.code,
      maximumFractionDigits: ["JPY","KRW","IDR","VND"].includes(item.code) ? 0 : 2
    }).format(amount);
  };
  const state = {
    country:regionFromLocale(),
    get currency(){ return currencyFor(this.country).code; },
    get currencyName(){ return currencyFor(this.country).name; },
    format
  };
  window.illegalChessPricing = state;
  const apply = () => {
    const price = document.querySelector("#no-ads-price-value");
    if (price) price.textContent = format(0.99, state.country);
    const countryLabel = document.querySelector("#coin-store-country");
    if (countryLabel) countryLabel.textContent = "Detected region: " + state.country + " · Prices shown in " + state.currency;
    const noAdsCurrency = document.querySelector("#no-ads-currency-note");
    if (noAdsCurrency) noAdsCurrency.textContent = "Estimated local equivalent · " + state.currency;
  };
  const detect = async () => {
    try {
      const response = await fetch("/api/geo", {headers:{accept:"application/json"}, cache:"no-store"});
      if (!response.ok) throw new Error("Country lookup unavailable");
      const data = await response.json();
      if (typeof data.country === "string" && /^[A-Z]{2}$/.test(data.country.toUpperCase())) {
        state.country = data.country.toUpperCase();
      }
    } catch (_) {
      // Locale fallback is used if the edge country lookup is unavailable.
    }
    apply();
    window.dispatchEvent(new CustomEvent("illegal-chess-country-ready", {detail:{
      country:state.country, currency:state.currency
    }}));
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => { apply(); detect(); });
  else { apply(); detect(); }
})();