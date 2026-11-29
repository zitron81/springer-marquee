/**
 * Springer Elementary Marquee Maker - Shared PTA Configuration
 * Update these values in one place when PayBee links, submission forms,
 * lead-time rules, or volunteer contact emails change.
 */
(function (global) {
  'use strict';

  global.MarqueeConfig = {
    schoolName: 'Springer Elementary',
    mascotName: 'Stingers',
    priceLabel: '$20',
    leadTimeNote: 'Please order at least 3 school days before your requested display date.',
    paybeeUrl: 'https://paybee.io/quickpay.html?handle=springerpta#optionList',
    ptaMilestonesPageUrl: 'https://www.springerpta.org/milestones',
    // Paste the PTA Google Drive folder or Google Form upload URL here when ready.
    submissionFormUrl: '',
    // Temporary PTA contact email for custom design requests; replace when ready.
    volunteerEmail: 'president@springerpta.org'
  };
})(window);
