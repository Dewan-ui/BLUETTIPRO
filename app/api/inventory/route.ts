
import { getSheetsClient } from '../../../lib/google-sheets';
import { InventoryItem, Category, StockSnapshot, Transaction } from '../../../types';

const normalizeValue = (val: any): number => {
  if (typeof val === 'number') return val;
  if (typeof val === 'string') {
    const cleaned = val.replace(/,/g, '').trim();
    const num = Number(cleaned);
    return isNaN(num) ? 0 : num;
  }
  return 0;
};

const classifyItem = (name: string): Category => {
  const n = name.toUpperCase();
  if (n.startsWith('AC') || n.startsWith('EB') || n.startsWith('EP')) {
    return 'Power Station';
  }
  return 'Accessory';
};

export async function GET() {
  try {
    const spreadsheetId = process.env.GOOGLE_SHEET_ID;
    if (!spreadsheetId) {
      console.error('[API Configuration Error]: GOOGLE_SHEET_ID is missing from environment variables.');
      return new Response(JSON.stringify({ error: "Configuration Error: Sheet ID missing" }), { 
        status: 500, 
        headers: { 'Content-Type': 'application/json' } 
      });
    }

    const sheets = await getSheetsClient();
    const spreadsheetMetadata = await sheets.spreadsheets.get({ spreadsheetId });
    const sheetTitles = spreadsheetMetadata.data.sheets
      ?.map((s) => s.properties?.title)
      .filter((title): title is string => !!title) || [];

    const allInventory: InventoryItem[] = [];
    const allTransactions: Transaction[] = [];

    for (const title of sheetTitles) {
      // CRITICAL FIX: Wrap sheet title in single quotes to handle spaces/special chars
      const response = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range: `'${title}'!A1:Z100`,
      });

      const rows = response.data.values;
      if (!rows || rows.length < 2) continue;

      const datesRow = rows[0];
      const dataRows = rows.slice(1);

      dataRows.forEach((row, rowIndex) => {
        const rawId = row[0];
        const name = String(row[1] || 'Unknown Item');
        const category = classifyItem(name);
        const snapshots: StockSnapshot[] = [];
        const startColumn = 4;
        
        for (let i = startColumn; i < row.length; i++) {
          const dateStr = String(datesRow[i]);
          const currentValue = normalizeValue(row[i]);
          
          snapshots.push({ date: dateStr, value: currentValue });

          if (i > startColumn) {
            const previousValue = normalizeValue(row[i - 1]);
            const delta = currentValue - previousValue;

            if (delta !== 0) {
              allTransactions.push({
                id: `tx-${title}-${rawId}-${i}`,
                timestamp: dateStr,
                itemName: name,
                branchName: title,
                originDestination: delta > 0 ? 'Central Logistics' : 'Direct Fulfillment',
                previousValue,
                newValue: currentValue,
                delta,
                type: delta > 0 ? 'Inbound' : 'Outbound',
              });
            }
          }
        }

        allInventory.push({
          id: normalizeValue(rawId) || (allInventory.length + 1),
          name,
          category,
          branch: title,
          snapshots,
        });
      });
    }

    const payload = {
      inventory: allInventory,
      transactions: allTransactions.sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, 100),
      lastSync: new Date().toISOString()
    };

    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store, max-age=0', // Disable caching for initial live debugging
      },
    });

  } catch (error: any) {
    console.error('[API Runtime Error]:', error);
    const message = error?.response?.data?.error?.message || error?.message || String(error);
    return new Response(JSON.stringify({ 
      error: 'Data transformation failed', 
      details: message 
    }), { 
      status: 500, 
      headers: { 'Content-Type': 'application/json' } 
    });
  }
}
