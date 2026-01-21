import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Input } from '../components/ui';
import useApi from '../hooks/useApi';
import './Compliance.css';

const INDUSTRIES = [
  { value: 'food', label: 'Food & Baked Goods', icon: '🍪' },
  { value: 'candles', label: 'Candles', icon: '🕯️' },
  { value: 'bath_body', label: 'Bath & Body Products', icon: '🧼' },
  { value: 'textiles', label: 'Textiles & Fabrics', icon: '🧵' },
  { value: 'woodworking', label: 'Woodworking', icon: '🪵' },
];

const STATES = [
  { value: 'CT', label: 'Connecticut' },
  { value: 'NY', label: 'New York' },
  { value: 'MA', label: 'Massachusetts' },
];

function Compliance() {
  const api = useApi();
  const [question, setQuestion] = useState('');
  const [industry, setIndustry] = useState('');
  const [state, setState] = useState('');
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState(null);
  const [error, setError] = useState('');

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    setError('');
    setAnswer(null);

    try {
      const response = await api.post('/api/compliance/ask', {
        question,
        industry: industry || undefined,
        jurisdiction: state || undefined,
      });
      setAnswer(response.answer);
    } catch (err) {
      setError(err.message || 'Failed to get an answer. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="compliance-page page">
      <div className="container">
        {/* Hero */}
        <div className="compliance-hero">
          <h1>Compliance Made Simple</h1>
          <p>
            Understand the regulations for selling homemade goods in your state. Our AI-powered
            compliance engine helps you navigate cottage food laws, labeling requirements, and more.
          </p>
        </div>

        {/* Ask a Question */}
        <section className="compliance-ask card">
          <h2>Ask a Compliance Question</h2>
          <p>
            Not sure if your product is compliant? Ask our AI compliance assistant for guidance.
          </p>

          <form onSubmit={handleAsk} className="ask-form">
            <div className="ask-filters">
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="ask-select"
              >
                <option value="">Any Industry</option>
                {INDUSTRIES.map((ind) => (
                  <option key={ind.value} value={ind.value}>
                    {ind.icon} {ind.label}
                  </option>
                ))}
              </select>

              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="ask-select"
              >
                <option value="">Any State</option>
                {STATES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="ask-input-row">
              <Input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g., Can I sell homemade cookies at a farmers market in Connecticut?"
              />
              <Button type="submit" variant="primary" loading={loading}>
                Ask
              </Button>
            </div>
          </form>

          {error && <div className="ask-error">{error}</div>}

          {answer && (
            <div className="ask-answer">
              <h3>Answer</h3>
              <div className="answer-content">{answer}</div>
              <p className="answer-disclaimer">
                This information is for general guidance only and should not be considered legal
                advice. Please consult with local authorities or a legal professional for specific
                compliance questions.
              </p>
            </div>
          )}
        </section>

        {/* Industry Guides */}
        <section className="compliance-industries">
          <h2>Industry Guides</h2>
          <div className="industry-grid">
            {INDUSTRIES.map((ind) => (
              <div key={ind.value} className="industry-card card">
                <span className="industry-icon">{ind.icon}</span>
                <h3>{ind.label}</h3>
                <p>Learn about regulations, labeling requirements, and best practices.</p>
              </div>
            ))}
          </div>
        </section>

        {/* State Rules */}
        <section className="compliance-states">
          <h2>State-by-State Rules</h2>
          <div className="states-grid">
            {STATES.map((s) => (
              <div key={s.value} className="state-card card">
                <h3>{s.label}</h3>
                <ul className="state-highlights">
                  {s.value === 'CT' && (
                    <>
                      <li>Cottage Food Law allows direct-to-consumer sales</li>
                      <li>$50,000 annual revenue limit</li>
                      <li>Must sell directly to end consumer</li>
                      <li>Specific labeling requirements</li>
                    </>
                  )}
                  {s.value === 'NY' && (
                    <>
                      <li>Home Processor Exemption available</li>
                      <li>Can sell at farmers markets and events</li>
                      <li>Specific product restrictions apply</li>
                      <li>Kitchen inspection may be required</li>
                    </>
                  )}
                  {s.value === 'MA' && (
                    <>
                      <li>Residential Kitchen Law permits home food sales</li>
                      <li>$25,000 annual revenue limit</li>
                      <li>Farmers markets and farm stands allowed</li>
                      <li>Self-certification process</li>
                    </>
                  )}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="compliance-cta">
          <h2>Ready to Start Selling?</h2>
          <p>
            Submit your product for compliance validation and get approved to sell on Cottage.
          </p>
          <Link to="/register?seller=true">
            <Button variant="primary" size="large">
              Become a Seller
            </Button>
          </Link>
        </section>
      </div>
    </div>
  );
}

export default Compliance;
