import React from 'react';
import flagsmith from 'flagsmith';
import { OldMultiStepCheckout } from './OldMultiStepCheckout';
import { StreamlinedOnePageCheckout } from './StreamlinedOnePageCheckout';

export const CheckoutSection: React.FC = () => {
  return (
    <section className="checkout-container">
      <h2>Complete Your Order</h2>
      {flagsmith.hasFeature('new_checkout_flow') ? (
        <StreamlinedOnePageCheckout />
      ) : (
        <OldMultiStepCheckout />
      )}
    </section>
  );
};
