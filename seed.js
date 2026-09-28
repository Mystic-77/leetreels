const crypto = require('crypto');
const db = require('./db');

const SVGS = {
  twoSum: "<svg viewBox='0 0 340 220' xmlns='http://www.w3.org/2000/svg'><style>.cell{fill:#3a454a;stroke:#445055;stroke-width:2;}.val{fill:#d3c6aa;font-family:monospace;font-size:24px;font-weight:bold;text-anchor:middle;}.idx{fill:#7a8478;font-family:monospace;font-size:12px;text-anchor:middle;}.cap{fill:#dbbc7f;font-family:monospace;font-size:13px;text-anchor:middle;}</style><text class='cap' x='170' y='24'>target = 9</text><rect class='cell' x='20' y='55' width='70' height='70' rx='10'/><rect class='cell' x='100' y='55' width='70' height='70' rx='10'/><rect class='cell' x='180' y='55' width='70' height='70' rx='10'/><rect class='cell' x='260' y='55' width='70' height='70' rx='10'/><text class='val' x='55' y='98'>2</text><text class='val' x='135' y='98'>7</text><text class='val' x='215' y='98'>11</text><text class='val' x='295' y='98'>15</text><text class='idx' x='55' y='142'>0</text><text class='idx' x='135' y='142'>1</text><text class='idx' x='215' y='142'>2</text><text class='idx' x='295' y='142'>3</text><g data-scene='0'><rect x='20' y='50' width='70' height='80' rx='12' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='170' y='195'>i=0 val=2, need 7. map={}</text></g><g data-scene='1'><rect x='20' y='50' width='70' height='80' rx='12' fill='none' stroke='#7fbbb3' stroke-width='2' stroke-dasharray='4'/><text class='cap' x='170' y='195'>2 not found, add {2:0} to map</text></g><g data-scene='2'><rect x='100' y='50' width='70' height='80' rx='12' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='170' y='195'>i=1 val=7, need 2. map={2:0}</text></g><g data-scene='3'><rect x='100' y='50' width='70' height='80' rx='12' fill='none' stroke='#a7c080' stroke-width='4'/><text class='cap' x='170' y='195' fill='#a7c080'>2 is in map at idx 0 -- match!</text></g><g data-scene='4'><rect x='20' y='50' width='70' height='80' rx='12' fill='none' stroke='#a7c080' stroke-width='4'/><rect x='100' y='50' width='70' height='80' rx='12' fill='none' stroke='#a7c080' stroke-width='4'/><text class='cap' x='170' y='195' fill='#a7c080'>return [0, 1]</text></g></svg>",
  threeSum: "<svg viewBox='0 0 380 220' xmlns='http://www.w3.org/2000/svg'><style>.cell{fill:#3a454a;stroke:#445055;stroke-width:2;}.val{fill:#d3c6aa;font-family:monospace;font-size:20px;font-weight:bold;text-anchor:middle;}.tag{font-family:monospace;font-size:13px;font-weight:bold;text-anchor:middle;}.cap{fill:#dbbc7f;font-family:monospace;font-size:12px;text-anchor:middle;}</style><text class='cap' x='190' y='18' font-size='13'>[-4, -1, -1, 0, 1, 2]  target = 0</text><rect class='cell' x='15' y='55' width='55' height='60' rx='8'/><rect class='cell' x='75' y='55' width='55' height='60' rx='8'/><rect class='cell' x='135' y='55' width='55' height='60' rx='8'/><rect class='cell' x='195' y='55' width='55' height='60' rx='8'/><rect class='cell' x='255' y='55' width='55' height='60' rx='8'/><rect class='cell' x='315' y='55' width='55' height='60' rx='8'/><text class='val' x='42' y='93'>-4</text><text class='val' x='102' y='93'>-1</text><text class='val' x='162' y='93'>-1</text><text class='val' x='222' y='93'>0</text><text class='val' x='282' y='93'>1</text><text class='val' x='342' y='93'>2</text><g data-scene='0'><rect x='75' y='50' width='55' height='70' rx='10' fill='none' stroke='#e69875' stroke-width='3'/><text class='tag' x='102' y='45' fill='#e69875'>i</text><rect x='135' y='50' width='55' height='70' rx='10' fill='none' stroke='#7fbbb3' stroke-width='3'/><text class='tag' x='162' y='140' fill='#7fbbb3'>L</text><rect x='315' y='50' width='55' height='70' rx='10' fill='none' stroke='#d699b6' stroke-width='3'/><text class='tag' x='342' y='140' fill='#d699b6'>R</text><text class='cap' x='190' y='170'>i=-1, L=-1, R=2 -&gt; sum = 0</text></g><g data-scene='1'><rect x='75' y='50' width='55' height='70' rx='10' fill='none' stroke='#e69875' stroke-width='3'/><rect x='135' y='50' width='55' height='70' rx='10' fill='none' stroke='#a7c080' stroke-width='4'/><rect x='315' y='50' width='55' height='70' rx='10' fill='none' stroke='#a7c080' stroke-width='4'/><text class='cap' x='190' y='170' fill='#a7c080'>found (-1, -1, 2) -- move L,R inward</text></g><g data-scene='2'><rect x='75' y='50' width='55' height='70' rx='10' fill='none' stroke='#e69875' stroke-width='3'/><text class='tag' x='102' y='45' fill='#e69875'>i</text><rect x='195' y='50' width='55' height='70' rx='10' fill='none' stroke='#7fbbb3' stroke-width='3'/><text class='tag' x='222' y='140' fill='#7fbbb3'>L</text><rect x='255' y='50' width='55' height='70' rx='10' fill='none' stroke='#d699b6' stroke-width='3'/><text class='tag' x='282' y='140' fill='#d699b6'>R</text><text class='cap' x='190' y='170'>i=-1, L=0, R=1 -&gt; sum = 0</text></g><g data-scene='3'><rect x='75' y='50' width='55' height='70' rx='10' fill='none' stroke='#e69875' stroke-width='3'/><rect x='195' y='50' width='55' height='70' rx='10' fill='none' stroke='#a7c080' stroke-width='4'/><rect x='255' y='50' width='55' height='70' rx='10' fill='none' stroke='#a7c080' stroke-width='4'/><text class='cap' x='190' y='170' fill='#a7c080'>found (-1, 0, 1) -- L meets R, done</text></g></svg>",
  validParens: "<svg viewBox='0 0 380 200' xmlns='http://www.w3.org/2000/svg'><style>.cell{fill:#3a454a;stroke:#445055;stroke-width:2;}.val{fill:#d3c6aa;font-family:monospace;font-size:22px;font-weight:bold;text-anchor:middle;}.cap{fill:#dbbc7f;font-family:monospace;font-size:13px;text-anchor:middle;}.small{fill:#7a8478;font-family:monospace;font-size:11px;text-anchor:middle;}</style><text class='cap' x='150' y='20'>s = \"()[]{}\"</text><rect class='cell' x='20' y='50' width='45' height='55' rx='8'/><rect class='cell' x='70' y='50' width='45' height='55' rx='8'/><rect class='cell' x='120' y='50' width='45' height='55' rx='8'/><rect class='cell' x='170' y='50' width='45' height='55' rx='8'/><rect class='cell' x='220' y='50' width='45' height='55' rx='8'/><rect class='cell' x='270' y='50' width='45' height='55' rx='8'/><text class='val' x='42' y='87'>(</text><text class='val' x='92' y='87'>)</text><text class='val' x='142' y='87'>[</text><text class='val' x='192' y='87'>]</text><text class='val' x='242' y='87'>{</text><text class='val' x='292' y='87'>}</text><text class='small' x='340' y='40'>stack</text><g data-scene='0'><rect x='20' y='45' width='45' height='65' rx='10' fill='none' stroke='#dbbc7f' stroke-width='3'/><rect x='320' y='95' width='40' height='18' rx='4' fill='#7fbbb3'/><text class='cap' x='190' y='150'>push ( -&gt; stack: [(]</text></g><g data-scene='1'><rect x='70' y='45' width='45' height='65' rx='10' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='190' y='150'>pop, matches ( -&gt; ok</text></g><g data-scene='2'><rect x='120' y='45' width='45' height='65' rx='10' fill='none' stroke='#dbbc7f' stroke-width='3'/><rect x='320' y='95' width='40' height='18' rx='4' fill='#7fbbb3'/><text class='cap' x='190' y='150'>push [ -&gt; stack: [[]</text></g><g data-scene='3'><rect x='170' y='45' width='45' height='65' rx='10' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='190' y='150'>pop, matches [ -&gt; ok</text></g><g data-scene='4'><rect x='220' y='45' width='45' height='65' rx='10' fill='none' stroke='#dbbc7f' stroke-width='3'/><rect x='320' y='95' width='40' height='18' rx='4' fill='#7fbbb3'/><text class='cap' x='190' y='150'>push { -&gt; stack: [{]</text></g><g data-scene='5'><rect x='270' y='45' width='45' height='65' rx='10' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='190' y='150'>pop, matches { -&gt; ok</text></g><g data-scene='6'><rect x='20' y='45' width='295' height='65' rx='14' fill='none' stroke='#a7c080' stroke-width='3'/><text class='cap' x='190' y='150' fill='#a7c080'>stack empty -&gt; valid!</text></g></svg>",
  bestStock: "<svg viewBox='0 0 340 200' xmlns='http://www.w3.org/2000/svg'><style>.bar{fill:#3a454a;stroke:#445055;stroke-width:2;}.val{fill:#d3c6aa;font-family:monospace;font-size:14px;text-anchor:middle;}.cap{fill:#dbbc7f;font-family:monospace;font-size:12px;text-anchor:middle;}</style><text class='cap' x='170' y='16'>prices = [7,1,5,3,6,4]</text><rect class='bar' x='20' y='76' width='40' height='84'/><rect class='bar' x='70' y='148' width='40' height='12'/><rect class='bar' x='120' y='100' width='40' height='60'/><rect class='bar' x='170' y='124' width='40' height='36'/><rect class='bar' x='220' y='88' width='40' height='72'/><rect class='bar' x='270' y='112' width='40' height='48'/><text class='val' x='40' y='70'>7</text><text class='val' x='90' y='142'>1</text><text class='val' x='140' y='94'>5</text><text class='val' x='190' y='118'>3</text><text class='val' x='240' y='82'>6</text><text class='val' x='290' y='106'>4</text><g data-scene='0'><rect x='20' y='70' width='40' height='96' rx='6' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='170' y='190'>day0: price=7, min=7, best=0</text></g><g data-scene='1'><rect x='70' y='142' width='40' height='24' rx='6' fill='none' stroke='#7fbbb3' stroke-width='3'/><text class='cap' x='170' y='190'>day1: price=1 -&gt; new min=1</text></g><g data-scene='2'><rect x='120' y='94' width='40' height='72' rx='6' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='170' y='190'>day2: price=5, profit=5-1=4, best=4</text></g><g data-scene='3'><rect x='170' y='118' width='40' height='48' rx='6' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='170' y='190'>day3: price=3, profit=2, best stays 4</text></g><g data-scene='4'><rect x='220' y='82' width='40' height='84' rx='6' fill='none' stroke='#a7c080' stroke-width='4'/><text class='cap' x='170' y='190' fill='#a7c080'>day4: price=6, profit=5 -&gt; new best!</text></g><g data-scene='5'><rect x='70' y='142' width='40' height='24' rx='6' fill='none' stroke='#7fbbb3' stroke-width='3'/><rect x='220' y='82' width='40' height='84' rx='6' fill='none' stroke='#a7c080' stroke-width='4'/><text class='cap' x='170' y='190' fill='#a7c080'>max profit = 5 (buy@1, sell@6)</text></g></svg>",
  maxSubarray: "<svg viewBox='0 0 380 200' xmlns='http://www.w3.org/2000/svg'><style>.cell{fill:#3a454a;stroke:#445055;stroke-width:2;}.val{fill:#d3c6aa;font-family:monospace;font-size:16px;font-weight:bold;text-anchor:middle;}.cap{fill:#dbbc7f;font-family:monospace;font-size:12px;text-anchor:middle;}</style><text class='cap' x='190' y='16' font-size='11'>[-2,1,-3,4,-1,2,1,-5,4]</text><rect class='cell' x='10' y='45' width='38' height='50' rx='6'/><rect class='cell' x='50' y='45' width='38' height='50' rx='6'/><rect class='cell' x='90' y='45' width='38' height='50' rx='6'/><rect class='cell' x='130' y='45' width='38' height='50' rx='6'/><rect class='cell' x='170' y='45' width='38' height='50' rx='6'/><rect class='cell' x='210' y='45' width='38' height='50' rx='6'/><rect class='cell' x='250' y='45' width='38' height='50' rx='6'/><rect class='cell' x='290' y='45' width='38' height='50' rx='6'/><rect class='cell' x='330' y='45' width='38' height='50' rx='6'/><text class='val' x='29' y='75'>-2</text><text class='val' x='69' y='75'>1</text><text class='val' x='109' y='75'>-3</text><text class='val' x='149' y='75'>4</text><text class='val' x='189' y='75'>-1</text><text class='val' x='229' y='75'>2</text><text class='val' x='269' y='75'>1</text><text class='val' x='309' y='75'>-5</text><text class='val' x='349' y='75'>4</text><g data-scene='0'><rect x='10' y='40' width='38' height='60' rx='8' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='190' y='150'>i=0: cur=-2, best=-2</text></g><g data-scene='1'><rect x='50' y='40' width='38' height='60' rx='8' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='190' y='150'>i=1: reset, cur=1, best=1</text></g><g data-scene='2'><rect x='130' y='40' width='38' height='60' rx='8' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='190' y='150'>i=3: reset, cur=4, best=4</text></g><g data-scene='3'><rect x='250' y='40' width='38' height='60' rx='8' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='190' y='150'>i=6: cur=6 -&gt; new best!</text></g><g data-scene='4'><rect x='130' y='40' width='158' height='60' rx='10' fill='none' stroke='#a7c080' stroke-width='4'/><text class='cap' x='190' y='150' fill='#a7c080'>max subarray = [4,-1,2,1] = 6</text></g></svg>",
  climbingStairs: "<svg viewBox='0 0 300 220' xmlns='http://www.w3.org/2000/svg'><style>.step{fill:#3a454a;stroke:#445055;stroke-width:2;}.val{fill:#d3c6aa;font-family:monospace;font-size:13px;text-anchor:middle;}.cap{fill:#dbbc7f;font-family:monospace;font-size:13px;text-anchor:middle;}</style><text class='cap' x='150' y='18'>n = 5 stairs</text><rect class='step' x='20' y='170' width='50' height='20'/><rect class='step' x='70' y='150' width='50' height='40'/><rect class='step' x='120' y='130' width='50' height='60'/><rect class='step' x='170' y='110' width='50' height='80'/><rect class='step' x='220' y='90' width='50' height='100'/><text class='val' x='45' y='184'>1</text><text class='val' x='95' y='174'>2</text><text class='val' x='145' y='154'>3</text><text class='val' x='195' y='134'>4</text><text class='val' x='245' y='114'>5</text><g data-scene='0'><rect x='20' y='165' width='50' height='25' rx='6' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='150' y='210'>ways(1) = 1</text></g><g data-scene='1'><rect x='70' y='145' width='50' height='45' rx='6' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='150' y='210'>ways(2) = 2</text></g><g data-scene='2'><rect x='120' y='125' width='50' height='65' rx='6' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='150' y='210'>ways(3) = ways(2)+ways(1) = 3</text></g><g data-scene='3'><rect x='170' y='105' width='50' height='85' rx='6' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='150' y='210'>ways(4) = ways(3)+ways(2) = 5</text></g><g data-scene='4'><rect x='220' y='85' width='50' height='105' rx='6' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='150' y='210'>ways(5) = ways(4)+ways(3) = 8</text></g><g data-scene='5'><rect x='20' y='85' width='250' height='110' rx='10' fill='none' stroke='#a7c080' stroke-width='3'/><text class='cap' x='150' y='210' fill='#a7c080'>answer: 8 ways</text></g></svg>",
  reverseList: "<svg viewBox='0 0 340 190' xmlns='http://www.w3.org/2000/svg'><style>.node{fill:#3a454a;stroke:#445055;stroke-width:2;}.val{fill:#d3c6aa;font-family:monospace;font-size:18px;font-weight:bold;text-anchor:middle;}.cap{fill:#dbbc7f;font-family:monospace;font-size:13px;text-anchor:middle;}.tag{font-family:monospace;font-size:11px;font-weight:bold;text-anchor:middle;}</style><text class='cap' x='170' y='18'>1 -&gt; 2 -&gt; 3 -&gt; 4 -&gt; null</text><circle class='node' cx='50' cy='80' r='30'/><circle class='node' cx='140' cy='80' r='30'/><circle class='node' cx='230' cy='80' r='30'/><circle class='node' cx='320' cy='80' r='30'/><text class='val' x='50' y='87'>1</text><text class='val' x='140' y='87'>2</text><text class='val' x='230' y='87'>3</text><text class='val' x='320' y='87'>4</text><defs><marker id='arrow' markerWidth='8' markerHeight='8' refX='4' refY='4' orient='auto'><path d='M0,0 L8,4 L0,8 Z' fill='#7fbbb3'/></marker><marker id='arrowrev' markerWidth='8' markerHeight='8' refX='4' refY='4' orient='auto'><path d='M0,0 L8,4 L0,8 Z' fill='#a7c080'/></marker></defs><g data-scene='0'><line x1='80' y1='80' x2='108' y2='80' stroke='#7fbbb3' stroke-width='3' marker-end='url(#arrow)'/><line x1='170' y1='80' x2='198' y2='80' stroke='#7fbbb3' stroke-width='3' marker-end='url(#arrow)'/><line x1='260' y1='80' x2='288' y2='80' stroke='#7fbbb3' stroke-width='3' marker-end='url(#arrow)'/><text class='tag' x='50' y='125' fill='#a7c080'>prev=null</text><text class='tag' x='140' y='125' fill='#dbbc7f'>curr</text><text class='cap' x='170' y='170'>prev=null, curr=1</text></g><g data-scene='1'><line x1='170' y1='80' x2='198' y2='80' stroke='#7fbbb3' stroke-width='3' marker-end='url(#arrow)'/><line x1='260' y1='80' x2='288' y2='80' stroke='#7fbbb3' stroke-width='3' marker-end='url(#arrow)'/><line x1='108' y1='95' x2='80' y2='95' stroke='#a7c080' stroke-width='3' marker-end='url(#arrowrev)'/><text class='tag' x='140' y='125' fill='#a7c080'>prev</text><text class='tag' x='230' y='125' fill='#dbbc7f'>curr</text><text class='cap' x='170' y='170'>flip 1-&gt;prev, prev=1, curr=2</text></g><g data-scene='2'><line x1='260' y1='80' x2='288' y2='80' stroke='#7fbbb3' stroke-width='3' marker-end='url(#arrow)'/><line x1='108' y1='95' x2='80' y2='95' stroke='#a7c080' stroke-width='3' marker-end='url(#arrowrev)'/><line x1='198' y1='95' x2='170' y2='95' stroke='#a7c080' stroke-width='3' marker-end='url(#arrowrev)'/><text class='tag' x='230' y='125' fill='#a7c080'>prev</text><text class='tag' x='320' y='125' fill='#dbbc7f'>curr</text><text class='cap' x='170' y='170'>flip 2-&gt;prev, prev=2, curr=3</text></g><g data-scene='3'><line x1='108' y1='95' x2='80' y2='95' stroke='#a7c080' stroke-width='3' marker-end='url(#arrowrev)'/><line x1='198' y1='95' x2='170' y2='95' stroke='#a7c080' stroke-width='3' marker-end='url(#arrowrev)'/><line x1='288' y1='95' x2='260' y2='95' stroke='#a7c080' stroke-width='3' marker-end='url(#arrowrev)'/><text class='tag' x='320' y='125' fill='#a7c080'>prev</text><text class='tag' x='320' y='45' fill='#dbbc7f'>curr=null</text><text class='cap' x='170' y='170' fill='#a7c080'>flip 3-&gt;prev, curr=null, done</text></g><g data-scene='4'><line x1='108' y1='95' x2='80' y2='95' stroke='#a7c080' stroke-width='3' marker-end='url(#arrowrev)'/><line x1='198' y1='95' x2='170' y2='95' stroke='#a7c080' stroke-width='3' marker-end='url(#arrowrev)'/><line x1='288' y1='95' x2='260' y2='95' stroke='#a7c080' stroke-width='3' marker-end='url(#arrowrev)'/><text class='cap' x='170' y='170' fill='#a7c080'>reversed: 4 -&gt; 3 -&gt; 2 -&gt; 1 -&gt; null</text></g></svg>",
};

const QUESTIONS = [
  {
    title: 'Two Sum',
    difficulty: 'Easy',
    topics: ['array', 'hash-map'],
    description: "Given an array of integers nums and an integer target, return the indices of the two numbers that add up to target. Each input has exactly one valid answer, and the same element can't be used twice.",
    examples: [
      { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'nums[0] + nums[1] = 2 + 7 = 9' },
      { input: 'nums = [3,2,4], target = 6', output: '[1,2]', explanation: 'nums[1] + nums[2] = 2 + 4 = 6' },
    ],
    constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', 'Exactly one valid answer exists'],
    quickApproach: 'Hashmap one-pass: for each number, check if target - num was already seen. O(n) time.',
    solutionTitle: 'Optimal — Hashmap',
    explanation: 'One pass with a hashmap. For each number, check if target - num was already seen. If yes, return the stored index and the current one. O(n) time, O(n) space.',
    pseudocode: `seen = {}
for i, num in enumerate(nums):
    need = target - num
    if need in seen:
        return [seen[need], i]
    seen[num] = i`,
    svg: SVGS.twoSum,
    narrationAudio: [
      '/audio/two-sum/0.wav',
      '/audio/two-sum/1.wav',
      '/audio/two-sum/2.wav',
      '/audio/two-sum/3.wav',
      '/audio/two-sum/4.wav',
    ],
  },
  {
    title: '3Sum',
    difficulty: 'Medium',
    topics: ['array', 'two-pointers', 'sorting'],
    description: 'Given an integer array nums, return all unique triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, j != k and nums[i] + nums[j] + nums[k] == 0.',
    examples: [
      { input: 'nums = [-1,0,1,2,-1,-4]', output: '[[-1,-1,2],[-1,0,1]]', explanation: 'These are the only two triplets that sum to 0.' },
    ],
    constraints: ['3 <= nums.length <= 3000', '-10^5 <= nums[i] <= 10^5'],
    quickApproach: 'Sort, then fix i and two-pointer the rest. O(n^2) time.',
    solutionTitle: 'Optimal — Sort + Two Pointers',
    explanation: 'Sort the array. Fix index i, then use two pointers (left just after i, right at the end) walking inward: if the triplet sum is too small move left up, too large move right down, and on a match record it and skip duplicates. O(n^2) time, O(1) extra space.',
    pseudocode: `nums.sort()
res = []
for i in range(len(nums)):
    if i > 0 and nums[i] == nums[i-1]:
        continue
    l, r = i + 1, len(nums) - 1
    while l < r:
        s = nums[i] + nums[l] + nums[r]
        if s < 0:
            l += 1
        elif s > 0:
            r -= 1
        else:
            res.append([nums[i], nums[l], nums[r]])
            l += 1; r -= 1
            while l < r and nums[l] == nums[l-1]:
                l += 1
return res`,
    svg: SVGS.threeSum,
  },
  {
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    topics: ['stack', 'string'],
    description: "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid — every open bracket must be closed by the same type of bracket, in the correct order.",
    examples: [
      { input: 's = "()[]{}"', output: 'true', explanation: 'Every bracket closes in the right order.' },
      { input: 's = "(]"', output: 'false', explanation: 'Mismatched bracket types.' },
    ],
    constraints: ['1 <= s.length <= 10^4', 's consists only of bracket characters'],
    quickApproach: 'Push opens onto a stack, pop and match on closes. Valid if the stack ends empty.',
    solutionTitle: 'Optimal — Stack',
    explanation: 'Push every opening bracket onto a stack. On a closing bracket, pop and check it matches the type. String is valid if the stack ends empty. O(n) time, O(n) space.',
    pseudocode: `stack = []
pairs = {')': '(', ']': '[', '}': '{'}
for ch in s:
    if ch in '([{':
        stack.append(ch)
    else:
        if not stack or stack.pop() != pairs[ch]:
            return False
return not stack`,
    svg: SVGS.validParens,
  },
  {
    title: 'Best Time to Buy and Sell Stock',
    difficulty: 'Easy',
    topics: ['array', 'dynamic-programming'],
    description: 'Given an array prices where prices[i] is the stock price on day i, find the maximum profit from choosing a single day to buy and a later day to sell. Return 0 if no profit is possible.',
    examples: [
      { input: 'prices = [7,1,5,3,6,4]', output: '5', explanation: 'Buy on day 1 (price=1), sell on day 4 (price=6), profit = 5.' },
      { input: 'prices = [7,6,4,3,1]', output: '0', explanation: 'Prices only fall, so no profit is possible.' },
    ],
    constraints: ['1 <= prices.length <= 10^5', '0 <= prices[i] <= 10^4'],
    quickApproach: 'Track min price so far; best profit = max(price - min). One pass.',
    solutionTitle: 'Optimal — One Pass',
    explanation: 'Track the minimum price seen so far while scanning left to right. At each day, compute price - min_so_far and keep the best. One pass, O(n) time, O(1) space.',
    pseudocode: `min_price = infinity
best = 0
for price in prices:
    min_price = min(min_price, price)
    best = max(best, price - min_price)
return best`,
    svg: SVGS.bestStock,
  },
  {
    title: 'Maximum Subarray',
    difficulty: 'Medium',
    topics: ['array', 'dynamic-programming', 'kadanes-algorithm'],
    description: 'Given an integer array nums, find the contiguous subarray (containing at least one number) with the largest sum, and return its sum.',
    examples: [
      { input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', output: '6', explanation: '[4,-1,2,1] has the largest sum = 6.' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    quickApproach: "Kadane's algorithm: extend or restart the running sum at each step.",
    solutionTitle: "Optimal — Kadane's Algorithm",
    explanation: "Kadane's algorithm: keep a running sum, resetting it to the current element whenever the running sum drops below it, and track the best sum seen. One pass, O(n) time, O(1) space.",
    pseudocode: `cur = best = nums[0]
for num in nums[1:]:
    cur = max(num, cur + num)
    best = max(best, cur)
return best`,
    svg: SVGS.maxSubarray,
  },
  {
    title: 'Climbing Stairs',
    difficulty: 'Easy',
    topics: ['dynamic-programming', 'math'],
    description: 'You are climbing a staircase with n steps. Each time you can climb either 1 or 2 steps. In how many distinct ways can you reach the top?',
    examples: [
      { input: 'n = 5', output: '8', explanation: 'ways(5) = ways(4) + ways(3) = 5 + 3 = 8' },
    ],
    constraints: ['1 <= n <= 45'],
    quickApproach: 'Fibonacci-style DP: ways(n) = ways(n-1) + ways(n-2).',
    solutionTitle: 'Optimal — Bottom-up DP',
    explanation: "Ways to reach step n = ways(n-1) + ways(n-2), since the last move is either a single step or a double step. Same recurrence as Fibonacci — build it up bottom-up in O(n) time, O(1) space.",
    pseudocode: `a, b = 1, 1
for _ in range(n - 1):
    a, b = b, a + b
return b`,
    svg: SVGS.climbingStairs,
  },
  {
    title: 'Reverse Linked List',
    difficulty: 'Easy',
    topics: ['linked-list', 'recursion'],
    description: 'Given the head of a singly linked list, reverse the list and return the new head.',
    examples: [
      { input: 'head = [1,2,3,4]', output: '[4,3,2,1]', explanation: "Every node's next pointer is flipped." },
    ],
    constraints: ['0 <= number of nodes <= 5000'],
    quickApproach: 'Walk with prev/curr, flip each next pointer as you go. O(n) time, O(1) space.',
    solutionTitle: 'Optimal — Iterative Pointers',
    explanation: "Walk the list with prev, curr, next pointers. At each node, flip curr's next to point at prev, then slide all three pointers forward. When curr hits null, prev is the new head. O(n) time, O(1) space.",
    pseudocode: `prev = None
curr = head
while curr:
    nxt = curr.next
    curr.next = prev
    prev = curr
    curr = nxt
return prev`,
    svg: SVGS.reverseList,
  },
];

const SEARCH_SORT_SVGS = {
  linearSearch: "<svg viewBox='0 0 350 190' xmlns='http://www.w3.org/2000/svg'><style>.cell{fill:#3a454a;stroke:#445055;stroke-width:2;}.val{fill:#d3c6aa;font-family:monospace;font-size:20px;font-weight:bold;text-anchor:middle;}.idx{fill:#7a8478;font-family:monospace;font-size:11px;text-anchor:middle;}.cap{fill:#dbbc7f;font-family:monospace;font-size:13px;text-anchor:middle;}</style><text class='cap' x='175' y='20'>target = 1</text><rect class='cell' x='10' y='50' width='50' height='55' rx='8'/><rect class='cell' x='65' y='50' width='50' height='55' rx='8'/><rect class='cell' x='120' y='50' width='50' height='55' rx='8'/><rect class='cell' x='175' y='50' width='50' height='55' rx='8'/><rect class='cell' x='230' y='50' width='50' height='55' rx='8'/><rect class='cell' x='285' y='50' width='50' height='55' rx='8'/><text class='val' x='35' y='84'>4</text><text class='val' x='90' y='84'>2</text><text class='val' x='145' y='84'>7</text><text class='val' x='200' y='84'>1</text><text class='val' x='255' y='84'>9</text><text class='val' x='310' y='84'>3</text><text class='idx' x='35' y='125'>0</text><text class='idx' x='90' y='125'>1</text><text class='idx' x='145' y='125'>2</text><text class='idx' x='200' y='125'>3</text><text class='idx' x='255' y='125'>4</text><text class='idx' x='310' y='125'>5</text><g data-scene='0'><rect x='10' y='45' width='50' height='65' rx='10' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='175' y='160'>check idx0=4, not 1</text></g><g data-scene='1'><rect x='65' y='45' width='50' height='65' rx='10' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='175' y='160'>check idx1=2, not 1</text></g><g data-scene='2'><rect x='120' y='45' width='50' height='65' rx='10' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='175' y='160'>check idx2=7, not 1</text></g><g data-scene='3'><rect x='175' y='45' width='50' height='65' rx='10' fill='none' stroke='#a7c080' stroke-width='4'/><text class='cap' x='175' y='160' fill='#a7c080'>check idx3=1 -- found!</text></g><g data-scene='4'><rect x='175' y='45' width='50' height='65' rx='10' fill='none' stroke='#a7c080' stroke-width='4'/><text class='cap' x='175' y='160' fill='#a7c080'>return index 3</text></g></svg>",
  binarySearchAny: "<svg viewBox='0 0 370 170' xmlns='http://www.w3.org/2000/svg'><style>.cell{fill:#3a454a;stroke:#445055;stroke-width:2;}.val{fill:#d3c6aa;font-family:monospace;font-size:18px;font-weight:bold;text-anchor:middle;}.cap{fill:#dbbc7f;font-family:monospace;font-size:12px;text-anchor:middle;}</style><text class='cap' x='185' y='18'>[1,3,5,5,5,7,9]  target = 5</text><rect class='cell' x='10' y='45' width='45' height='55' rx='8'/><rect class='cell' x='60' y='45' width='45' height='55' rx='8'/><rect class='cell' x='110' y='45' width='45' height='55' rx='8'/><rect class='cell' x='160' y='45' width='45' height='55' rx='8'/><rect class='cell' x='210' y='45' width='45' height='55' rx='8'/><rect class='cell' x='260' y='45' width='45' height='55' rx='8'/><rect class='cell' x='310' y='45' width='45' height='55' rx='8'/><text class='val' x='32' y='78'>1</text><text class='val' x='82' y='78'>3</text><text class='val' x='132' y='78'>5</text><text class='val' x='182' y='78'>5</text><text class='val' x='232' y='78'>5</text><text class='val' x='282' y='78'>7</text><text class='val' x='332' y='78'>9</text><g data-scene='0'><rect x='160' y='40' width='45' height='65' rx='10' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='185' y='140'>lo=0 hi=6 mid=3 val=5 -- found (any match)!</text></g><g data-scene='1'><rect x='160' y='40' width='45' height='65' rx='10' fill='none' stroke='#a7c080' stroke-width='4'/><text class='cap' x='185' y='140' fill='#a7c080'>return index 3 (could be any occurrence)</text></g></svg>",
  binarySearchFirst: "<svg viewBox='0 0 370 170' xmlns='http://www.w3.org/2000/svg'><style>.cell{fill:#3a454a;stroke:#445055;stroke-width:2;}.val{fill:#d3c6aa;font-family:monospace;font-size:18px;font-weight:bold;text-anchor:middle;}.cap{fill:#dbbc7f;font-family:monospace;font-size:12px;text-anchor:middle;}</style><text class='cap' x='185' y='18'>[1,3,5,5,5,7,9]  target = 5</text><rect class='cell' x='10' y='45' width='45' height='55' rx='8'/><rect class='cell' x='60' y='45' width='45' height='55' rx='8'/><rect class='cell' x='110' y='45' width='45' height='55' rx='8'/><rect class='cell' x='160' y='45' width='45' height='55' rx='8'/><rect class='cell' x='210' y='45' width='45' height='55' rx='8'/><rect class='cell' x='260' y='45' width='45' height='55' rx='8'/><rect class='cell' x='310' y='45' width='45' height='55' rx='8'/><text class='val' x='32' y='78'>1</text><text class='val' x='82' y='78'>3</text><text class='val' x='132' y='78'>5</text><text class='val' x='182' y='78'>5</text><text class='val' x='232' y='78'>5</text><text class='val' x='282' y='78'>7</text><text class='val' x='332' y='78'>9</text><g data-scene='0'><rect x='160' y='40' width='45' height='65' rx='10' fill='none' stroke='#e69875' stroke-width='3'/><text class='cap' x='185' y='140'>mid=3 val=5 matches -- record, search left (hi=2)</text></g><g data-scene='1'><rect x='60' y='40' width='45' height='65' rx='10' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='185' y='140'>mid=1 val=3 &lt;5 -- search right (lo=2)</text></g><g data-scene='2'><rect x='110' y='40' width='45' height='65' rx='10' fill='none' stroke='#e69875' stroke-width='3'/><text class='cap' x='185' y='140'>mid=2 val=5 matches -- record, hi=1 (lo&gt;hi, stop)</text></g><g data-scene='3'><rect x='110' y='40' width='45' height='65' rx='10' fill='none' stroke='#a7c080' stroke-width='4'/><text class='cap' x='185' y='140' fill='#a7c080'>first occurrence = index 2</text></g></svg>",
  binarySearchLast: "<svg viewBox='0 0 370 170' xmlns='http://www.w3.org/2000/svg'><style>.cell{fill:#3a454a;stroke:#445055;stroke-width:2;}.val{fill:#d3c6aa;font-family:monospace;font-size:18px;font-weight:bold;text-anchor:middle;}.cap{fill:#dbbc7f;font-family:monospace;font-size:12px;text-anchor:middle;}</style><text class='cap' x='185' y='18'>[1,3,5,5,5,7,9]  target = 5</text><rect class='cell' x='10' y='45' width='45' height='55' rx='8'/><rect class='cell' x='60' y='45' width='45' height='55' rx='8'/><rect class='cell' x='110' y='45' width='45' height='55' rx='8'/><rect class='cell' x='160' y='45' width='45' height='55' rx='8'/><rect class='cell' x='210' y='45' width='45' height='55' rx='8'/><rect class='cell' x='260' y='45' width='45' height='55' rx='8'/><rect class='cell' x='310' y='45' width='45' height='55' rx='8'/><text class='val' x='32' y='78'>1</text><text class='val' x='82' y='78'>3</text><text class='val' x='132' y='78'>5</text><text class='val' x='182' y='78'>5</text><text class='val' x='232' y='78'>5</text><text class='val' x='282' y='78'>7</text><text class='val' x='332' y='78'>9</text><g data-scene='0'><rect x='160' y='40' width='45' height='65' rx='10' fill='none' stroke='#e69875' stroke-width='3'/><text class='cap' x='185' y='140'>mid=3 val=5 matches -- record, search right (lo=4)</text></g><g data-scene='1'><rect x='260' y='40' width='45' height='65' rx='10' fill='none' stroke='#dbbc7f' stroke-width='3'/><text class='cap' x='185' y='140'>mid=5 val=7 &gt;5 -- search left (hi=4)</text></g><g data-scene='2'><rect x='210' y='40' width='45' height='65' rx='10' fill='none' stroke='#e69875' stroke-width='3'/><text class='cap' x='185' y='140'>mid=4 val=5 matches -- record, lo=5 (lo&gt;hi, stop)</text></g><g data-scene='3'><rect x='210' y='40' width='45' height='65' rx='10' fill='none' stroke='#a7c080' stroke-width='4'/><text class='cap' x='185' y='140' fill='#a7c080'>last occurrence = index 4</text></g></svg>",
  bubbleSort: "<svg viewBox='0 0 320 190' xmlns='http://www.w3.org/2000/svg'><style>.cell{fill:#3a454a;stroke:#445055;stroke-width:2;}.val{fill:#d3c6aa;font-family:monospace;font-size:20px;font-weight:bold;text-anchor:middle;}.cap{fill:#dbbc7f;font-family:monospace;font-size:12px;text-anchor:middle;}</style><rect class='cell' x='20' y='50' width='50' height='55' rx='8'/><rect class='cell' x='80' y='50' width='50' height='55' rx='8'/><rect class='cell' x='140' y='50' width='50' height='55' rx='8'/><rect class='cell' x='200' y='50' width='50' height='55' rx='8'/><rect class='cell' x='260' y='50' width='50' height='55' rx='8'/><g data-scene='0'><text class='val' x='45' y='84'>5</text><text class='val' x='105' y='84'>3</text><text class='val' x='165' y='84'>4</text><text class='val' x='225' y='84'>1</text><text class='val' x='285' y='84'>2</text><rect x='20' y='45' width='110' height='65' rx='10' fill='none' stroke='#e69875' stroke-width='3'/><text class='cap' x='160' y='150'>compare 5,3 -&gt; swap</text></g><g data-scene='1'><text class='val' x='45' y='84'>3</text><text class='val' x='105' y='84'>5</text><text class='val' x='165' y='84'>4</text><text class='val' x='225' y='84'>1</text><text class='val' x='285' y='84'>2</text><rect x='80' y='45' width='110' height='65' rx='10' fill='none' stroke='#e69875' stroke-width='3'/><text class='cap' x='160' y='150'>compare 5,4 -&gt; swap</text></g><g data-scene='2'><text class='val' x='45' y='84'>3</text><text class='val' x='105' y='84'>4</text><text class='val' x='165' y='84'>5</text><text class='val' x='225' y='84'>1</text><text class='val' x='285' y='84'>2</text><rect x='140' y='45' width='110' height='65' rx='10' fill='none' stroke='#e69875' stroke-width='3'/><text class='cap' x='160' y='150'>compare 5,1 -&gt; swap</text></g><g data-scene='3'><text class='val' x='45' y='84'>3</text><text class='val' x='105' y='84'>4</text><text class='val' x='165' y='84'>1</text><text class='val' x='225' y='84'>5</text><text class='val' x='285' y='84'>2</text><rect x='200' y='45' width='110' height='65' rx='10' fill='none' stroke='#e69875' stroke-width='3'/><text class='cap' x='160' y='150'>compare 5,2 -&gt; swap</text></g><g data-scene='4'><text class='val' x='45' y='84'>3</text><text class='val' x='105' y='84'>4</text><text class='val' x='165' y='84'>1</text><text class='val' x='225' y='84'>2</text><text class='val' x='285' y='84'>5</text><rect x='260' y='45' width='50' height='65' rx='10' fill='none' stroke='#a7c080' stroke-width='4'/><text class='cap' x='160' y='150' fill='#a7c080'>pass 1 done -- 5 is in place</text></g><g data-scene='5'><text class='val' x='45' y='84'>1</text><text class='val' x='105' y='84'>2</text><text class='val' x='165' y='84'>3</text><text class='val' x='225' y='84'>4</text><text class='val' x='285' y='84'>5</text><rect x='20' y='45' width='290' height='65' rx='12' fill='none' stroke='#a7c080' stroke-width='4'/><text class='cap' x='160' y='150' fill='#a7c080'>after more passes: sorted!</text></g></svg>",
  mergeSort: "<svg viewBox='0 0 360 200' xmlns='http://www.w3.org/2000/svg'><style>.box{fill:#3a454a;stroke:#445055;stroke-width:2;}.val{fill:#d3c6aa;font-family:monospace;font-size:15px;font-weight:bold;text-anchor:middle;}.cap{fill:#dbbc7f;font-family:monospace;font-size:12px;text-anchor:middle;}</style><g data-scene='0'><rect class='box' x='110' y='50' width='140' height='45' rx='10'/><text class='val' x='180' y='78'>[5, 3, 8, 4, 2]</text><text class='cap' x='180' y='150'>start: unsorted array</text></g><g data-scene='1'><rect class='box' x='40' y='50' width='90' height='45' rx='10'/><text class='val' x='85' y='78'>[5, 3]</text><rect class='box' x='230' y='50' width='120' height='45' rx='10'/><text class='val' x='290' y='78'>[8, 4, 2]</text><text class='cap' x='180' y='150'>divide into halves</text></g><g data-scene='2'><rect class='box' x='10' y='50' width='55' height='45' rx='10'/><text class='val' x='37' y='78'>[5]</text><rect class='box' x='75' y='50' width='55' height='45' rx='10'/><text class='val' x='102' y='78'>[3]</text><rect class='box' x='190' y='50' width='55' height='45' rx='10'/><text class='val' x='217' y='78'>[8]</text><rect class='box' x='255' y='50' width='55' height='45' rx='10'/><text class='val' x='282' y='78'>[4]</text><rect class='box' x='320' y='50' width='40' height='45' rx='10'/><text class='val' x='340' y='78'>[2]</text><text class='cap' x='180' y='150'>divide until single elements</text></g><g data-scene='3'><rect class='box' x='40' y='50' width='90' height='45' rx='10'/><text class='val' x='85' y='78'>[3, 5]</text><rect class='box' x='210' y='50' width='140' height='45' rx='10'/><text class='val' x='280' y='78'>[2, 4, 8]</text><text class='cap' x='180' y='150'>merge sorted halves</text></g><g data-scene='4'><rect class='box' x='90' y='50' width='180' height='45' rx='10' fill='none' stroke='#a7c080' stroke-width='4'/><text class='val' x='180' y='78' fill='#a7c080'>[2, 3, 4, 5, 8]</text><text class='cap' x='180' y='150' fill='#a7c080'>merged -- fully sorted</text></g></svg>",
  quickSort: "<svg viewBox='0 0 360 200' xmlns='http://www.w3.org/2000/svg'><style>.box{fill:#3a454a;stroke:#445055;stroke-width:2;}.val{fill:#d3c6aa;font-family:monospace;font-size:15px;font-weight:bold;text-anchor:middle;}.cap{fill:#dbbc7f;font-family:monospace;font-size:12px;text-anchor:middle;}</style><g data-scene='0'><rect class='box' x='90' y='50' width='180' height='45' rx='10'/><text class='val' x='180' y='78'>[4, 2, 6, 1, <tspan fill=\"#e69875\">5</tspan>]</text><text class='cap' x='180' y='150'>pick pivot = 5 (last element)</text></g><g data-scene='1'><rect class='box' x='20' y='50' width='110' height='45' rx='10'/><text class='val' x='75' y='78'>[4, 2, 1]</text><rect class='box' x='145' y='50' width='55' height='45' rx='10' stroke='#e69875' stroke-width='3'/><text class='val' x='172' y='78'>[5]</text><rect class='box' x='215' y='50' width='55' height='45' rx='10'/><text class='val' x='242' y='78'>[6]</text><text class='cap' x='180' y='150'>partition: &lt;5 left, &gt;5 right</text></g><g data-scene='2'><rect class='box' x='10' y='50' width='40' height='45' rx='10' stroke='#e69875' stroke-width='3'/><text class='val' x='30' y='78'>[1]</text><rect class='box' x='60' y='50' width='90' height='45' rx='10'/><text class='val' x='105' y='78'>[4, 2]</text><rect class='box' x='165' y='50' width='55' height='45' rx='10'/><text class='val' x='192' y='78'>[5]</text><rect class='box' x='235' y='50' width='55' height='45' rx='10'/><text class='val' x='262' y='78'>[6]</text><text class='cap' x='180' y='150'>recurse left partition, pivot=1</text></g><g data-scene='3'><rect class='box' x='60' y='50' width='240' height='45' rx='10' fill='none' stroke='#a7c080' stroke-width='4'/><text class='val' x='180' y='78' fill='#a7c080'>[1, 2, 4, 5, 6]</text><text class='cap' x='180' y='150' fill='#a7c080'>combine partitions -- sorted!</text></g></svg>",
};

// Non-DSA content uses category + an 'overview' first card instead of
// 'question'. No schema or frontend change was needed to add these.
const CONCEPTS = [
  {
    title: 'Design a URL Shortener',
    category: 'system-design',
    topics: ['scalability', 'databases'],
    description: 'Design a service like bit.ly: given a long URL, return a short code that redirects to it. Needs to handle high read (redirect) traffic, generate unique codes without collisions, and scale horizontally.',
    keyPoints: [
      'Base62-encode an auto-incrementing ID, or hash + collision-check, to generate short codes.',
      'Redirects are read-heavy — cache short_code -> long_url aggressively (CDN/Redis).',
      'Use a key-value store (DynamoDB/Cassandra) for O(1) lookups; SQL works fine at moderate scale too.',
      'Custom aliases and expiry are common follow-up requirements.',
    ],
    takeaway: 'Optimize for reads: cache the hot path, keep the write path (code generation) simple and collision-free.',
    solutions: [{
      title: 'High-level architecture',
      explanation: 'Client -> Load Balancer -> App servers (stateless) -> Cache (short_code -> long_url) -> DB fallback on cache miss. A separate ID-generation service (e.g. Snowflake-style or a DB sequence) hands out unique IDs that get base62-encoded into the short code.',
      pseudocode: `POST /shorten(long_url):
    id = next_unique_id()
    code = base62_encode(id)
    db.save(code, long_url)
    return code

GET /:code:
    long_url = cache.get(code) or db.get(code)
    redirect(long_url)`,
    }],
  },
  {
    title: 'Linear Search',
    category: 'concept',
    topics: ['searching'],
    description: 'Check every element in order until the target is found or the array is exhausted. Works on unsorted data, but that generality costs you O(n) time.',
    keyPoints: [
      "Doesn't require the array to be sorted.",
      'Worst case (target absent, or at the very end) checks every element.',
      'Simple enough that for very small arrays it can beat binary search in practice.',
    ],
    takeaway: 'O(n) time, O(1) space -- the fallback when you cannot assume sorted order.',
    solutions: [{
      title: 'Optimal — Sequential Scan',
      explanation: 'Walk the array left to right, comparing each element to the target. Return the index on a match; if you reach the end with no match, the target is not present.',
      pseudocode: `for i in range(len(nums)):
    if nums[i] == target:
        return i
return -1`,
      svg: SEARCH_SORT_SVGS.linearSearch,
    }],
  },
  {
    title: 'Binary Search',
    category: 'concept',
    topics: ['searching', 'two-pointers'],
    description: 'On a sorted array, repeatedly halve the search range: compare the middle element to the target and discard the half that cannot contain it. Three common variants change what happens on a match: stop immediately (any occurrence), or keep narrowing toward the edges (first / last occurrence).',
    keyPoints: [
      'Requires the array to be sorted.',
      'Each comparison discards half the remaining range -- O(log n) time.',
      'With duplicate values, plain binary search only guarantees finding *a* match, not a specific one.',
      "First/last-occurrence variants don't stop on a match -- they record it and keep searching one side.",
    ],
    takeaway: 'O(log n) time, O(1) space -- but pick the right variant when duplicates matter.',
    solutions: [
      {
        title: 'Any Occurrence',
        explanation: 'The classic binary search: stop and return as soon as the middle element equals the target. If the array has duplicates, which index you land on depends on the split points -- it is not guaranteed to be the first or last one.',
        pseudocode: `lo, hi = 0, len(nums) - 1
while lo <= hi:
    mid = (lo + hi) // 2
    if nums[mid] == target:
        return mid
    elif nums[mid] < target:
        lo = mid + 1
    else:
        hi = mid - 1
return -1`,
        svg: SEARCH_SORT_SVGS.binarySearchAny,
      },
      {
        title: 'First Occurrence',
        explanation: "On a match, remember the index but keep searching the left half (hi = mid - 1) in case an earlier occurrence exists. The last recorded index is the first occurrence.",
        pseudocode: `lo, hi, ans = 0, len(nums) - 1, -1
while lo <= hi:
    mid = (lo + hi) // 2
    if nums[mid] == target:
        ans = mid
        hi = mid - 1   # keep looking left
    elif nums[mid] < target:
        lo = mid + 1
    else:
        hi = mid - 1
return ans`,
        svg: SEARCH_SORT_SVGS.binarySearchFirst,
      },
      {
        title: 'Last Occurrence',
        explanation: 'Mirror of first-occurrence: on a match, remember the index but keep searching the right half (lo = mid + 1). The last recorded index is the last occurrence.',
        pseudocode: `lo, hi, ans = 0, len(nums) - 1, -1
while lo <= hi:
    mid = (lo + hi) // 2
    if nums[mid] == target:
        ans = mid
        lo = mid + 1   # keep looking right
    elif nums[mid] < target:
        lo = mid + 1
    else:
        hi = mid - 1
return ans`,
        svg: SEARCH_SORT_SVGS.binarySearchLast,
      },
    ],
  },
  {
    title: 'Bubble Sort',
    category: 'concept',
    topics: ['sorting'],
    description: 'Repeatedly step through the array, swapping adjacent elements that are out of order. Each full pass bubbles the largest remaining element to its final position at the end.',
    keyPoints: [
      'Simple to implement, stable (equal elements keep their relative order).',
      'O(n^2) comparisons/swaps in the worst and average case.',
      'Can early-exit a pass with no swaps once the array is already sorted.',
    ],
    takeaway: 'O(n^2) time, O(1) space -- rarely used in practice beyond teaching, but the intuition (bubble the max to the end) shows up elsewhere.',
    solutions: [{
      title: 'Optimal — Adjacent Swaps',
      explanation: 'On each pass, compare every adjacent pair and swap if out of order. After pass k, the k largest elements are correctly placed at the end, so each pass can shrink its range by one.',
      pseudocode: `for i in range(len(nums)):
    swapped = False
    for j in range(len(nums) - 1 - i):
        if nums[j] > nums[j+1]:
            nums[j], nums[j+1] = nums[j+1], nums[j]
            swapped = True
    if not swapped:
        break`,
      svg: SEARCH_SORT_SVGS.bubbleSort,
    }],
  },
  {
    title: 'Merge Sort',
    category: 'concept',
    topics: ['sorting', 'divide-and-conquer', 'recursion'],
    description: 'A divide-and-conquer sort: split the array in half recursively down to single elements, then merge sorted halves back together in linear time per level.',
    keyPoints: [
      'Guaranteed O(n log n) time regardless of input order.',
      'Stable, but needs O(n) extra space for the merge step.',
      'Merging two sorted arrays is O(n) -- the algorithm does log n levels of merges.',
    ],
    takeaway: 'O(n log n) time, O(n) space -- the reliable choice when worst-case guarantees matter.',
    solutions: [{
      title: 'Optimal — Divide and Merge',
      explanation: 'Recursively split the array into halves until each piece has one element (trivially sorted), then merge pairs of sorted pieces back together by repeatedly taking the smaller front element from each side.',
      pseudocode: `def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    return merge(left, right)

def merge(left, right):
    result = []
    while left and right:
        result.append(left.pop(0) if left[0] <= right[0] else right.pop(0))
    return result + left + right`,
      svg: SEARCH_SORT_SVGS.mergeSort,
    }],
  },
  {
    title: 'Quick Sort',
    category: 'concept',
    topics: ['sorting', 'divide-and-conquer', 'recursion'],
    description: 'A divide-and-conquer sort: pick a pivot, partition the array so smaller elements land left and larger ones land right of it, then recursively sort each partition.',
    keyPoints: [
      'Average O(n log n), but worst case O(n^2) on already-sorted input with a bad pivot choice.',
      'In-place (O(log n) space for recursion) -- no extra array needed like merge sort.',
      'Pivot choice matters: random or median-of-three pivots avoid the worst case in practice.',
    ],
    takeaway: 'Average O(n log n) time, O(log n) space -- usually the fastest general-purpose sort in practice.',
    solutions: [{
      title: 'Optimal — Lomuto Partition',
      explanation: 'Pick the last element as pivot. Walk the array, moving everything smaller than the pivot to the front; the pivot then drops into its final sorted position, splitting the array into two partitions to recurse on.',
      pseudocode: `def quick_sort(arr, lo, hi):
    if lo >= hi:
        return
    pivot = arr[hi]
    i = lo
    for j in range(lo, hi):
        if arr[j] < pivot:
            arr[i], arr[j] = arr[j], arr[i]
            i += 1
    arr[i], arr[hi] = arr[hi], arr[i]
    quick_sort(arr, lo, i - 1)
    quick_sort(arr, i + 1, hi)`,
      svg: SEARCH_SORT_SVGS.quickSort,
    }],
  },
];

const insertItem = db.prepare(
  'INSERT INTO items (id, title, category, difficulty, topics, created_at) VALUES (?, ?, ?, ?, ?, ?)'
);
const insertCard = db.prepare(
  'INSERT INTO cards (id, item_id, kind, position, data) VALUES (?, ?, ?, ?, ?)'
);

db.exec('BEGIN');
try {
  QUESTIONS.forEach((q, i) => {
    const id = crypto.randomUUID();
    const createdAt = Date.now() + i;
    insertItem.run(id, q.title, 'dsa-question', q.difficulty, JSON.stringify(q.topics), createdAt);

    insertCard.run(crypto.randomUUID(), id, 'question', 0, JSON.stringify({
      description: q.description,
      examples: q.examples,
      constraints: q.constraints,
      quickApproach: q.quickApproach,
    }));

    insertCard.run(crypto.randomUUID(), id, 'solution', 1, JSON.stringify({
      title: q.solutionTitle,
      explanation: q.explanation,
      pseudocode: q.pseudocode,
      svg: q.svg,
      narrationAudio: q.narrationAudio,
    }));
  });

  CONCEPTS.forEach((c, i) => {
    const id = crypto.randomUUID();
    const createdAt = Date.now() + QUESTIONS.length + i;
    insertItem.run(id, c.title, c.category, null, JSON.stringify(c.topics), createdAt);

    insertCard.run(crypto.randomUUID(), id, 'overview', 0, JSON.stringify({
      description: c.description,
      keyPoints: c.keyPoints,
      takeaway: c.takeaway,
    }));

    c.solutions.forEach((s, j) => {
      insertCard.run(crypto.randomUUID(), id, 'solution', j + 1, JSON.stringify({
        title: s.title,
        explanation: s.explanation,
        pseudocode: s.pseudocode,
        svg: s.svg,
      }));
    });
  });

  db.exec('COMMIT');
} catch (err) {
  db.exec('ROLLBACK');
  throw err;
}
console.log(`Seeded ${QUESTIONS.length} dsa-questions and ${CONCEPTS.length} concepts.`);
