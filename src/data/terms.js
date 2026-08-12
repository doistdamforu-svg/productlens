// Vocabulary adapter: pages read labels from here so a service
// analysis speaks "customers / churn / acquisition" while a physical
// product speaks "units / returns / channels".
export function terms(p) {
  const s = p.kind === 'service'
  return {
    isService: s,
    unitsLabel: s ? 'Active customers' : 'Units sold (12 mo)',
    unitsShort: s ? 'Customers' : 'Units',
    unitNoun: s ? 'customers' : 'units',
    monthlyUnits: s ? 'Customers' : 'Units / month',
    returnsLabel: s ? 'Churn rate' : 'Return rate',
    channelLabel: s ? 'Acquisition mix' : 'Channel mix',
    channelSub: s ? 'Share of new customers by acquisition channel' : 'Share of units by sales channel',
    priceLabel: s ? 'Price / month' : 'Price',
    salesTitle: s ? 'Customer growth' : 'Monthly units',
    aovLabel: s ? 'Revenue / customer' : 'Avg. order value',
  }
}
