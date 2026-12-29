import test from 'ava';
import CSVFileValidator from './src/csv-file-validator';

const config = {
	headers: [
		{ name: 'First Name', inputName: 'first_name' },
		{ name: 'Last Name', inputName: 'last_name' },
		{ name: 'Phone Number', inputName: 'phone_number' },
		{ name: 'Email Address', inputName: 'email_address' }
	]
};

// Header is row 1, so the rows with a missing field are rows 5, 10 and 12.
const csv = [
	'First Name,Last Name,Phone Number,Email Address',
	'A,B,1,a@example.com',
	'C,D,2,c@example.com',
	'E,F,3,e@example.com',
	'G,H,4',
	'I,J,5,i@example.com',
	'K,L,6,k@example.com',
	'M,N,7,m@example.com',
	'O,P,8,o@example.com',
	'Q,R,9',
	'S,T,10,s@example.com',
	'U,V,11'
].join('\n');

test('fields mismatch reports the 1-based row number, like other validation errors', async t => {
	const result = await CSVFileValidator(csv, config);
	const mismatches = result.inValidData.filter(e => e.message.startsWith('Number of fields mismatch'));

	t.deepEqual(mismatches.map(e => e.rowIndex), [5, 10, 12]);
	t.deepEqual(mismatches.map(e => e.message), [
		'Number of fields mismatch: expected 4 fields but parsed 3. In the row 5',
		'Number of fields mismatch: expected 4 fields but parsed 3. In the row 10',
		'Number of fields mismatch: expected 4 fields but parsed 3. In the row 12'
	]);
});

test('fields mismatch row number matches the row number of other errors on the same row', async t => {
	const requiredConfig = {
		headers: config.headers.map((h, i) => i === 0 ? { ...h, required: true } : h)
	};
	const input = [
		'First Name,Last Name,Phone Number,Email Address',
		'A,B,1,a@example.com',
		',B,1'
	].join('\n');
	const result = await CSVFileValidator(input, requiredConfig);
	const mismatch = result.inValidData.find(e => e.message.startsWith('Number of fields mismatch'));
	const required = result.inValidData.find(e => e.message.includes('is required'));

	t.truthy(mismatch);
	t.truthy(required);
	t.is(required.rowIndex, 3);
	t.is(mismatch.rowIndex, required.rowIndex);
});
