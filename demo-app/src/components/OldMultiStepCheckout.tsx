import React from 'react';

export const OldMultiStepCheckout: React.FC = () => {
  return (
    <div className="legacy-checkout-card">
      <h3>Legacy 5-Step Checkout</h3>
      <p>Billing Info → Shipping Info → Payment Gateway → Review → Confirmation</p>
      <button className="btn-secondary">Step 1 of 5: Next</button>
    </div>
  );
};
