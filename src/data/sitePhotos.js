import {
  about, activities, eventsHeaderImage, givingHeroImage, hero, sermonsHeaderImage,
} from './siteContent'

/** The bundled photo for each slot in shared/imageSlots.js, used until an editor replaces it. */
export const defaultPhotos = {
  'home-hero': hero.image,
  'about-hero': about.heroImage,
  'pastor-portrait': about.pastorPortrait,
  'events-header': eventsHeaderImage,
  'sermons-header': sermonsHeaderImage,
  give: givingHeroImage,
  ...Object.fromEntries(about.leadership.map((leader, i) => [`leader-${i + 1}`, leader.image])),
  ...Object.fromEntries(activities.map((activity) => [`activity-${activity.id}`, activity.image])),
}
