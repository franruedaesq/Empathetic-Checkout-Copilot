import { useCheckoutStore } from './store';
import { ProactiveCopilot } from './ProactiveCopilot';

export default function CheckoutPage() {
  const { plan, paymentErrors, setPlan, triggerPaymentError } = useCheckoutStore();

  return (
    <div className="checkout-page">
      <div className="checkout-card">
        <h1 className="checkout-title">Upgrade your Workspace</h1>
        <p className="checkout-subtitle">Choose the plan that works best for you.</p>

        <div className="plan-toggle">
          <button
            onClick={() => setPlan('monthly')}
            className={`plan-btn ${plan === 'monthly' ? 'plan-btn--active' : ''}`}
          >
            Monthly
          </button>
          <button
            onClick={() => setPlan('yearly')}
            className={`plan-btn ${plan === 'yearly' ? 'plan-btn--active' : ''}`}
          >
            Yearly <span className="plan-badge">Save 20%</span>
          </button>
        </div>

        <div className="pricing-display">
          <span className="price">{plan === 'monthly' ? '$29' : '$23'}</span>
          <span className="price-period">/ month</span>
          {plan === 'yearly' && <span className="price-note">billed annually</span>}
        </div>

        <div className="features-list">
          <div className="feature-item">✓ Unlimited projects</div>
          <div className="feature-item">✓ Priority support</div>
          <div className="feature-item">✓ Advanced analytics</div>
          <div className="feature-item">✓ Team collaboration</div>
        </div>

        <button className="pay-btn" onClick={triggerPaymentError}>
          Pay Now
        </button>

        {paymentErrors > 0 && (
          <div className="error-banner">
            ⚠️ Card declined. Please check your payment details and try again.
            {paymentErrors > 1 && <span> (Attempt {paymentErrors})</span>}
          </div>
        )}

        <p className="faq-link">
          <a href="#faq">Having trouble? See our FAQ →</a>
        </p>
      </div>

      {/* The Copilot floats over the UI, watching the semantic engine */}
      <ProactiveCopilot />
    </div>
  );
}
