function detectFraud(amount, contact, email) {
  let riskScore = 0;
  let flags = [];

  if (amount > 50000) {
    riskScore += 70;
    flags.push('High Amount');
  } else if (amount > 20000) {
    riskScore += 30;
    flags.push('Medium Amount');
  }

  if (!email || email.includes('temp') || email.includes('disposable')) {
    riskScore += 20;
    flags.push('Suspicious Email');
  }

  // Contact-based checks: flag missing or short contact numbers
  if (!contact || contact.replace(/\D/g, '').length < 10) {
    riskScore += 10;
    flags.push('Missing/Invalid Contact');
  }

  if (riskScore >= 70) return { flag: 'High Risk', riskScore, flags };
  if (riskScore >= 30) return { flag: 'Medium Risk', riskScore, flags };
  return { flag: null, riskScore, flags };
}

module.exports = { detectFraud };
