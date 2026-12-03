import { integrityIssues } from './dataIntegrity';

describe('integrityIssues', () => {
  it('lists sources that did not verify, sorted', () => {
    expect(
      integrityIssues({
        p2: { dataset: 'dropped', discovery: 'verified' },
        p1: { discovery: 'unverified' },
      }),
    ).toEqual(['p1 discovery unverified', 'p2 dataset dropped']);
  });

  it('is empty when everything verified or the record predates the field', () => {
    expect(integrityIssues({ p1: { discovery: 'verified' } })).toEqual([]);
    expect(integrityIssues(undefined)).toEqual([]);
  });
});
