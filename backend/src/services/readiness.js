const CRITICAL_CAP = 60;

/**
 * Transparent, deterministic readiness score calculation.
 * Base formula: (confirmed requirements / total tracked requirements) * 100
 * Critical risk cap: capped at 60% whenever a High-severity risk or unresolved contradiction remains.
 */
export function calculateReadiness({
    mentionedItems = [],
    confirmedItems = [],
    unclearItems = [],
    missingItems = [],
    riskFlags = [],
    contradictions = [],
    checklist = [],
}) {
    const confirmedFromList = Array.isArray(confirmedItems) ? confirmedItems.length : 0;
    const checklistConfirmed = Array.isArray(checklist)
        ? checklist.filter((item) => item?.status === 'confirmed').length
        : 0;
    const checklistTotal = Array.isArray(checklist) ? checklist.length : 0;

    const reqTotal =
        (Array.isArray(mentionedItems) ? mentionedItems.length : 0) +
        (Array.isArray(unclearItems) ? unclearItems.length : 0) +
        (Array.isArray(missingItems) ? missingItems.length : 0) +
        confirmedFromList;

    // Prefer checklist tracking once populated, otherwise track extracted requirement items
    const totalTracked = checklistTotal > 0 ? checklistTotal : reqTotal;
    const confirmedCount = checklistTotal > 0 ? checklistConfirmed : confirmedFromList;

    const unclearCount = Array.isArray(unclearItems) ? unclearItems.length : 0;
    const missingCount = Array.isArray(missingItems) ? missingItems.length : 0;
    const mentionedCount = Array.isArray(mentionedItems) ? mentionedItems.length : 0;

    const criticalRisks = (Array.isArray(riskFlags) ? riskFlags : []).filter(
        (risk) => String(risk?.severity || '').toLowerCase() === 'high' && !risk?.resolved
    );
    const unresolvedContradictions = (Array.isArray(contradictions) ? contradictions : []).filter(
        (item) => item?.status !== 'resolved'
    );

    const hasCriticalBlocker = criticalRisks.length > 0 || unresolvedContradictions.length > 0;
    const baseScore = totalTracked > 0 ? Math.round((confirmedCount / totalTracked) * 100) : 0;

    let finalScore = baseScore;
    let capped = false;

    if (hasCriticalBlocker && finalScore > CRITICAL_CAP) {
        finalScore = CRITICAL_CAP;
        capped = true;
    }

    // Never show 100% if any unclear/missing requirement or critical blocker remains
    if (finalScore === 100 && (unclearCount > 0 || missingCount > 0 || hasCriticalBlocker)) {
        finalScore = 95;
    }

    const remainingActions = [];
    if (unresolvedContradictions.length > 0) {
        remainingActions.push(
            `Resolve ${unresolvedContradictions.length} open contradiction(s) before development.`
        );
    }
    if (criticalRisks.length > 0) {
        remainingActions.push(
            `Address ${criticalRisks.length} high-severity risk(s) to lift the ${CRITICAL_CAP}% readiness cap.`
        );
    }
    if (missingCount > 0) {
        remainingActions.push(`Obtain answers for ${missingCount} missing requirement(s).`);
    }
    if (unclearCount > 0) {
        remainingActions.push(`Clarify ${unclearCount} unclear requirement(s) with the client.`);
    }
    if (totalTracked > confirmedCount) {
        remainingActions.push(
            `Confirm the remaining ${totalTracked - confirmedCount} tracked requirement(s) after client review.`
        );
    }

    let explanation = '';
    if (totalTracked === 0) {
        explanation = 'No requirements have been tracked yet, so readiness is 0%.';
    } else if (capped) {
        explanation = `Base score is ${baseScore}% (${confirmedCount}/${totalTracked} confirmed), but readiness is capped at ${CRITICAL_CAP}% because ${criticalRisks.length} high-severity risk(s) and ${unresolvedContradictions.length} unresolved contradiction(s) remain.`;
    } else if (hasCriticalBlocker) {
        explanation = `Readiness is ${finalScore}% (${confirmedCount}/${totalTracked} confirmed). A ${CRITICAL_CAP}% cap applies while high-severity risks or contradictions remain unresolved.`;
    } else if (finalScore >= 80 && missingCount === 0 && unclearCount === 0) {
        explanation = `Readiness is ${finalScore}% (${confirmedCount}/${totalTracked} confirmed) with no critical blockers remaining.`;
    } else {
        explanation = `Readiness is ${finalScore}% (${confirmedCount}/${totalTracked} confirmed). Complete the remaining clarifications to prepare the brief for development.`;
    }

    return {
        score: finalScore,
        baseScore,
        capped,
        capValue: CRITICAL_CAP,
        trackingSource: checklistTotal > 0 ? 'checklist' : 'requirements',
        totalTracked,
        confirmedCount,
        mentionedCount,
        unclearCount,
        missingCount,
        criticalRiskCount: criticalRisks.length,
        unresolvedContradictionCount: unresolvedContradictions.length,
        remainingActions,
        explanation,
        disclaimer:
            'This readiness score measures requirement clarity and preparation only; it is not an objective guarantee of project success.',
    };
}
