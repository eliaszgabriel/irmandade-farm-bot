function hasReviewerRole(member, reviewerRoleId) {
  if (!reviewerRoleId) return false;
  return member.roles.cache.has(reviewerRoleId);
}

module.exports = { hasReviewerRole };
