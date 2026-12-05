// Thin Uniswap Trading API client (REST, no SDK — see FEEDBACK.md §5).
// The consumer calls /quote first and /swap second; the two-step flow maps
// exactly onto the AKTA gate: decide, then execute (frozen spec §7).

const BASE = 'https://trade-api.gateway.uniswap.org/v1';

export class UniswapTradingApi {
  constructor(apiKey, fetchFn = fetch) {
    this.apiKey = apiKey;
    this.fetch = fetchFn;
  }

  async #post(path, body) {
    const res = await this.fetch(BASE + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': this.apiKey },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`Uniswap ${path}: HTTP ${res.status} ${await res.text()}`);
    return res.json();
  }

  /** Price a swap without executing it. type CLASSIC per spec §7. */
  quote(params) {
    return this.#post('/quote', { type: 'CLASSIC', ...params });
  }

  /** Execute the swap a quote priced. */
  swap(params) {
    return this.#post('/swap', { type: 'CLASSIC', ...params });
  }
}
