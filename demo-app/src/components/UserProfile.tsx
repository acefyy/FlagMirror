import React from 'react';
import flagsmith from 'flagsmith';

export const UserProfileBadge: React.FC = () => {
  // GHOST FLAG: This flag was deleted from Flagsmith dashboard months ago,
  // but developer forgot to remove the call from code!
  if (flagsmith.hasFeature('legacy_user_badge')) {
    return <span className="badge-legacy">Legacy Founder 2023</span>;
  }

  return <span className="badge-standard">Pro Member</span>;
};
