import React from 'react';
import { StreamlinedOnePageCheckout } from './StreamlinedOnePageCheckout';

export const CheckoutSection: React.FC = () => {
  return (
    <section className="checkout-container">
      <h2>Complete Your Order</h2>
      {<StreamlinedOnePageCheckout />}
    </section>
  );
};
