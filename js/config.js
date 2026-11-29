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
    // Optional: Paste a PTA Google Form URL (with a File Upload field) here to make
    // Step 3 link directly to the form instead of opening an email client.
    submissionFormUrl: '',
    // Replace with the real PTA marquee volunteer email address when ready.
    volunteerEmail: 'marquee@springerpta.org'
  };
})(window);
