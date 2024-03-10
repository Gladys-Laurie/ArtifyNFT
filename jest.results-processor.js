// Jest results processor for custom output formatting
module.exports = (results) => {
  // Process test results
  const { testResults, numTotalTests, numPassedTests, numFailedTests, numPendingTests } = results;
  
  // Log summary
  console.log('\n=== Test Results Summary ===');
  console.log(`Total Tests: ${numTotalTests}`);
  console.log(`Passed: ${numPassedTests}`);
  console.log(`Failed: ${numFailedTests}`);
  console.log(`Pending: ${numPendingTests}`);
  
  // Log failed tests
  if (numFailedTests > 0) {
    console.log('\n=== Failed Tests ===');
    testResults.forEach((testResult) => {
      if (testResult.numFailingTests > 0) {
        console.log(`\n${testResult.testFilePath}:`);
        testResult.testResults.forEach((test) => {
          if (test.status === 'failed') {
            console.log(`  ❌ ${test.title}`);
            if (test.failureMessages.length > 0) {
              console.log(`    ${test.failureMessages[0]}`);
            }
          }
        });
      }
    });
  }
  
  // Return results for further processing
  return results;
};
