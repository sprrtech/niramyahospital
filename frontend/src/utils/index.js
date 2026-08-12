export function numberToWords(num) {
  if (num === 0) return 'zero';

  const belowTwenty = [
    'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen',
    'eighteen', 'nineteen'
  ];

  const tens = [
    'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'
  ];

  const aboveThousand = [
    '', 'thousand', 'million', 'billion', 'trillion'
  ];

  function helper(n) {
    if (n === 0) return '';
    if (n < 20) return `${belowTwenty[n - 1]} `;
    if (n < 100) return `${tens[Math.floor(n / 10) - 2]} ${helper(n % 10)}`;
    return `${belowTwenty[Math.floor(n / 100) - 1]} hundred ${helper(n % 100)}`;
  }

  let word = '';
  let index = 0;

  while (num > 0) {
    if (num % 1000 !== 0) {
      word = `${helper(num % 1000) + aboveThousand[index]} ${word}`;
    }
    num = Math.floor(num / 1000);
    index++;
  }

  return word.trim();
}
