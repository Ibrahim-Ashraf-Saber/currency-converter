import { useEffect, useState } from "react";

export default function App() {
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [convertedCurrency, setConvertedCurrency] = useState("EUR");
  const [convertedAmount, setConvertedAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const result = isLoading
    ? "Loading..."
    : amount
    ? (amount * convertedAmount).toFixed(2)
    : "";

  useEffect(() => {
    const controller = new AbortController();

    async function fetchConvertedAmount() {
      try {
        setIsLoading(true);
        setError("");
        const res = await fetch(
          `https://api.frankfurter.app/latest?base=${currency}&symbols=${convertedCurrency}`,
          { signal: controller.signal }
        );

        if (!res.ok) {
          throw new Error(`Error ${res.status}`);
        }

        const data = await res.json();
        if (!data.rates || !data.rates[convertedCurrency]) {
          throw new Error(`Currency ${convertedCurrency} not supported`);
        }

        setConvertedAmount(Number(data.rates[convertedCurrency]));
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }

    if (!amount) {
      setConvertedAmount("");
      setError("");
      return;
    }

    if (currency === convertedCurrency) {
      setConvertedAmount(1);
      return;
    }

    fetchConvertedAmount();

    return () => {
      controller.abort();
    };
  }, [amount, currency, convertedCurrency]);

  return (
    <div className="app">
      <header className="header">
        <h1>Currency Converter</h1>
        <p>
          Check live rates, set rate alerts, receive notifications and more.
        </p>
      </header>
      <div className="card">
        <div className="amount">
          <p>Amount</p>
          <div>
            <img src={`/${currency}.png`} alt="flag" className="flag" />
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="CAD">CAD</option>
              <option value="INR">INR</option>
            </select>
            <input
              type="text"
              inputMode="decimal"
              pattern="[0-9]*"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
        </div>
        <div className="icon">
          <div>
            <img src="icon.png" alt="icon" />
          </div>
        </div>
        <div className="amount">
          <p>Converted Amount</p>
          <div>
            <img
              src={`/${convertedCurrency}.png`}
              alt="flag"
              className="flag"
            />
            <select
              value={convertedCurrency}
              onChange={(e) => setConvertedCurrency(e.target.value)}
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="CAD">CAD</option>
              <option value="INR">INR</option>
            </select>
            <input type="text" disabled value={result} />
          </div>
        </div>
      </div>
      <footer>
        {amount && !error && (
          <>
            <p>Indicative Exchange Rate</p>
            <div>
              1 {currency} = {convertedAmount} {convertedCurrency}
            </div>
          </>
        )}
        {error && <div style={{ color: "red" }}>⚠️ {error}</div>}
      </footer>
    </div>
  );
}
