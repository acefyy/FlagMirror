import React from 'react';
import flagsmith from 'flagsmith';
import { FlashSaleHolidayBanner } from './FlashSaleHolidayBanner';

export const TopBanner: React.FC = () => {
  if (flagsmith.hasFeature('holiday_flash_sale')) {
    return <FlashSaleHolidayBanner />;
  }

  return (
    <div className="default-announcement">
      <span>Welcome to Acme Cloud SaaS Platform</span>
    </div>
  );
};
