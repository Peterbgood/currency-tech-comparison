import React, { useState, useEffect } from 'react';

function App() {
  const [amount, setAmount] = useState(1);
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [exchangeRate, setExchangeRate] = useState(0);
  const [convertedAmount, setConvertedAmount] = useState(0);
  const [allCurrencies, setAllCurrencies] = useState([]);
  const [rawJson, setRawJson] = useState(null);

  // Helper to get Country Name from Currency Code
  const getCurrencyName = (code) => {
    try {
      const displayNames = new Intl.DisplayNames(['en'], { type: 'currency' });
      return displayNames.of(code);
    } catch (e) {
      return "";
    }
  };

  useEffect(() => {
    const API_KEY = 'fea4ed12d823e1461b4ed159';
    const url = `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/${fromCurrency}`;

    fetch(url)
      .then(res => res.json())
      .then(data => {
        setRawJson(data);
        const rate = data.conversion_rates[toCurrency];
        setExchangeRate(rate);
        setAllCurrencies(Object.keys(data.conversion_rates));
        setConvertedAmount((amount * rate).toFixed(2));
      })
      .catch(err => console.error("API Error:", err));
  }, [amount, fromCurrency, toCurrency]);

  const soapXml = `
<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope">
  <soap:Header/>
  <soap:Body>
    <m:GetConversionRateResponse>
      <m:Result>success</m:Result>
      <m:BaseCurrency>${fromCurrency} (${getCurrencyName(fromCurrency)})</m:BaseCurrency>
      <m:TargetCurrency>${toCurrency} (${getCurrencyName(toCurrency)})</m:TargetCurrency>
      <m:Rate>${exchangeRate}</m:Rate>
    </m:GetConversionRateResponse>
  </soap:Body>
</soap:Envelope>`.trim();

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-8 font-sans">
      <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full border border-slate-200 mb-8">
        <h1 className="text-2xl font-bold text-slate-800 mb-6 text-center">Currency Converter</h1>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Amount</label>
            <input 
              type="number" 
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-300 rounded-lg outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">From</label>
              <select value={fromCurrency} onChange={(e) => setFromCurrency(e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-300 rounded-lg text-sm">
                {allCurrencies.map(c => <option key={c} value={c}>{c} - {getCurrencyName(c)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">To</label>
              <select value={toCurrency} onChange={(e) => setToCurrency(e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-300 rounded-lg text-sm">
                {allCurrencies.map(c => <option key={c} value={c}>{c} - {getCurrencyName(c)}</option>)}
              </select>
            </div>
          </div>

          <div className="mt-8 p-4 bg-blue-50 rounded-lg text-center border border-blue-100">
            <p className="text-xs text-blue-600 font-bold uppercase mb-1">{getCurrencyName(fromCurrency)} to {getCurrencyName(toCurrency)}</p>
            <p className="text-3xl font-bold text-blue-900">{amount} {fromCurrency} = {convertedAmount} {toCurrency}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-5xl">
        <div className="bg-slate-900 rounded-lg p-4 overflow-hidden border border-slate-700">
          <div className="flex justify-between items-center mb-2">
            <span className="text-green-400 font-mono text-xs font-bold uppercase tracking-widest">REST Response (JSON)</span>
          </div>
          <pre className="text-blue-300 text-[11px] font-mono overflow-auto h-64 leading-relaxed">
            {JSON.stringify(rawJson, null, 2)}
          </pre>
        </div>

        <div className="bg-slate-900 rounded-lg p-4 overflow-hidden border border-slate-700">
          <div className="flex justify-between items-center mb-2">
            <span className="text-orange-400 font-mono text-xs font-bold uppercase tracking-widest">SOAP Response (XML)</span>
          </div>
          <pre className="text-orange-200 text-[11px] font-mono overflow-auto h-64 leading-relaxed">
            {soapXml}
          </pre>
        </div>
      </div>
    </div>
  );
}

export default App;