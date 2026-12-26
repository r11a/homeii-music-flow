import { describe, it, expect, vi } from "vitest";
import { AudioScheduler } from "../src/sendspin-js/audio/scheduler.js";
import { SendspinPlayer } from "../src/sendspin-js/index.js";
describe("local playback scheduling", () => {
 it.each([
   [true, "quality-local", {latencyHint:"playback"}],
   [true, "sync", {sampleRate:44100}],
   [false, "quality-local", {sampleRate:44100}],
 ])("chooses the native iOS playback clock only for local audio (iOS=%s, mode=%s)", (isIOS, correctionMode, options) => {
   const context = {
     sampleRate: 48000, createGain: () => ({connect:vi.fn(),gain:{}}),
     createMediaStreamDestination: () => ({stream:{}}),
     createBuffer: vi.fn(() => ({getChannelData: () => new Float32Array(4)})),
   };
   const ctor = vi.fn(function () { return context; });
   vi.stubGlobal("AudioContext",ctor);
   vi.stubGlobal("navigator",{audioSession:{}});
   try {
     const player = new AudioScheduler({
       isIOS, correctionMode, outputMode:"media-element",
       stateManager:{volume:75,streamGeneration:1,currentStreamFormat:{sample_rate:44100}},
       audioElement:{play:vi.fn(async () => {})},
     });
     player.recorrectionMonitor.start = vi.fn();
     player.scheduleQueueProcessing = vi.fn();
     player.initAudioContext();
     player.initAudioContext();
     expect(ctor).toHaveBeenCalledExactlyOnceWith(options);
     player.handleDecodedChunk({generation:1, sampleRate:44100, serverTimeUs:1200, samples:[new Float32Array(4)]});
     expect(context.createBuffer).toHaveBeenCalledWith(1,4,44100);
   } finally { vi.unstubAllGlobals(); }
 });
 it.each([true, false])("only recovers active playback (playing=%s)", async (isPlaying) => {
   const player = { isPlaying, scheduler: { resumeAudioContext: vi.fn(async () => {}), startAudioElement: vi.fn() } };
   await SendspinPlayer.prototype.resumePlayback.call(player);
   expect(player.scheduler.resumeAudioContext).toHaveBeenCalledTimes(isPlaying ? 1 : 0);
   expect(player.scheduler.startAudioElement).toHaveBeenCalledTimes(isPlaying ? 1 : 0);
 });
 it("does not restart the output if playback stops during audio recovery", async () => {
   const player = { isPlaying: true, scheduler: { startAudioElement: vi.fn() } };
   player.scheduler.resumeAudioContext = vi.fn(async () => { player.isPlaying = false; });
   await SendspinPlayer.prototype.resumePlayback.call(player);
   expect(player.scheduler.startAudioElement).not.toHaveBeenCalled();
 });
 it("batches incoming audio without depending on throttled background timers", async () => {
   const card={cancelScheduledRefill:vi.fn(),queueProcessScheduled:false,processAudioQueue:vi.fn()};
   AudioScheduler.prototype.scheduleQueueProcessing.call(card);
   AudioScheduler.prototype.scheduleQueueProcessing.call(card);
   expect(card.processAudioQueue).not.toHaveBeenCalled();
   await Promise.resolve();
   expect(card.processAudioQueue).toHaveBeenCalledOnce();
   expect(card.queueProcessScheduled).toBe(false);
 });
 it("resumes an interrupted audio route", async () => {
   const card={audioContext:{state:"interrupted",resume:vi.fn(async()=>{})},audioBufferQueue:[{}],scheduleQueueProcessing:vi.fn(),usesRecorrectionMonitor:false};
   await AudioScheduler.prototype.resumeAudioContext.call(card);
   expect(card.audioContext.resume).toHaveBeenCalledOnce();
   expect(card.scheduleQueueProcessing).toHaveBeenCalledOnce();
 });
});
