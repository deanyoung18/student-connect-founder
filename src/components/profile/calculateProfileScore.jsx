/**
 * Calculate profile score based on exact scoring rules (0-100)
 * Returns: { score, label }
 */
export function calculateProfileScore(userProfile, userProjects = [], userGigs = []) {
  let score = 0;

  // A. PROFILE BASICS (40 points)
  
  // Has a profile photo: 15 points
  if (userProfile?.profile_image && userProfile.profile_image.trim().length > 0) {
    score += 15;
  }

  // Name filled: 5 points
  if (userProfile?.name && userProfile.name.trim().length > 0) {
    score += 5;
  }

  // Age filled: 5 points
  if (userProfile?.age && userProfile.age > 0) {
    score += 5;
  }

  // Location filled: 5 points
  if (userProfile?.location && userProfile.location.trim().length > 0) {
    score += 5;
  }

  // Role type selected: 5 points
  if (userProfile?.role_type && userProfile.role_type.trim().length > 0) {
    score += 5;
  }

  // Major OR description field filled: 5 points
  const hasMajorOrDescription = 
    (userProfile?.major && userProfile.major.trim().length > 0) ||
    (userProfile?.extra_details && userProfile.extra_details.trim().length > 0);
  if (hasMajorOrDescription) {
    score += 5;
  }

  // B. BIO & PROFILE INFO (25 points)
  
  const bioLength = userProfile?.extra_details?.trim().length || 0;
  
  // Bio/About Me not empty: 10 points
  if (bioLength > 0) {
    score += 10;
  }

  // Bio length > 80 characters: +5
  if (bioLength > 80) {
    score += 5;
  }

  // Bio length > 150 characters: +5
  if (bioLength > 150) {
    score += 5;
  }

  // At least 1 interest / skill / tag: 5 points
  const hasSkillsOrInterests = 
    (userProfile?.skills && userProfile.skills.length > 0) ||
    (userProfile?.business_industry && userProfile.business_industry.trim().length > 0);
  if (hasSkillsOrInterests) {
    score += 5;
  }

  // C. EXPERIENCE & ACTIVITY (25 points)
  
  const totalPosts = (userProjects?.length || 0) + (userGigs?.length || 0);
  
  // Posted at least ONE gig or project: 10 points
  if (totalPosts >= 1) {
    score += 10;
  }

  // Posted TWO or more gigs or projects: +5
  if (totalPosts >= 2) {
    score += 5;
  }

  // Updated profile in last 30 days: 10 points
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const lastUpdated = userProfile?.profile_last_reviewed || userProfile?.updated_date;
  if (lastUpdated && new Date(lastUpdated) >= thirtyDaysAgo) {
    score += 10;
  }

  // D. ADDITIONAL DETAILS (10 points)
  
  // External link present: 5 points
  const hasExternalLink = !!(
    userProfile?.linkedin_url || 
    userProfile?.portfolio_url || 
    userProfile?.website_url || 
    userProfile?.instagram_url ||
    userProfile?.tiktok_url
  );
  if (hasExternalLink) {
    score += 5;
  }

  // School level selected: 5 points
  if (userProfile?.school_level && userProfile.school_level.trim().length > 0) {
    score += 5;
  }

  // Cap at 100
  score = Math.min(100, Math.round(score));

  // Determine label
  let label = "Needs Work";
  if (score >= 85) {
    label = "Excellent";
  } else if (score >= 70) {
    label = "Good";
  } else if (score >= 50) {
    label = "Fair";
  }

  return {
    score,
    label
  };
}