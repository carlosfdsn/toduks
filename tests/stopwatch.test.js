import test from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY_STOPWATCH, normalizeStopwatch, elapsedTime, changeStopwatch, stopwatchText } from '../src/stopwatch.js';
test('start, pause, resume and reset stopwatch without counting paused time',()=>{
 const active=changeStopwatch(EMPTY_STOPWATCH,'start',1000);
 assert.equal(elapsedTime(active,3400),2400);
 const paused=changeStopwatch(active,'pause',3400);
 assert.equal(elapsedTime(paused,9999),2400);
 const resumed=changeStopwatch(paused,'start',10000);
 assert.equal(elapsedTime(resumed,11100),3500);
 assert.deepEqual(changeStopwatch(resumed,'reset',12000),EMPTY_STOPWATCH);
});
test('stored running state survives reload and background time',()=>{
 const state=normalizeStopwatch(JSON.parse(JSON.stringify({elapsed:5000,startedAt:2000})),10000);
 assert.equal(elapsedTime(state,10000),13000);
 assert.deepEqual(normalizeStopwatch({elapsed:-1,startedAt:200000},10000),EMPTY_STOPWATCH);
 assert.equal(elapsedTime({elapsed:1000,startedAt:5000},1000),1000);
});
test('repeated start and pause are idempotent and formatting handles long durations',()=>{
 const running=changeStopwatch(EMPTY_STOPWATCH,'start',1000);
 assert.equal(changeStopwatch(running,'start',3000),running);
 assert.equal(changeStopwatch(EMPTY_STOPWATCH,'pause',1000),EMPTY_STOPWATCH);
 assert.equal(stopwatchText(3661000),'01:01:01');
 assert.equal(stopwatchText(360002000),'100:00:02');
});
