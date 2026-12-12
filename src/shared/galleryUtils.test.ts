import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampSliderPosition,
  computePointerPercentage,
  FALLBACK_DEMO_COMPARISON,
  getClosestPresetIndex,
  splitGalleryItems,
} from './galleryUtils';
import type { GalleryItem } from '../types/site';

test('clampSliderPosition bounds percentage between 5 and 95', () => {
  assert.equal(clampSliderPosition(-10), 5);
  assert.equal(clampSliderPosition(0), 5);
  assert.equal(clampSliderPosition(26.4), 26);
  assert.equal(clampSliderPosition(100), 95);
  assert.equal(clampSliderPosition(Number.NaN), 50);
});

test('computePointerPercentage translates clientX to bounded slider percent', () => {
  assert.equal(computePointerPercentage(150, 100, 200), 25);
  assert.equal(computePointerPercentage(300, 100, 200), 95);
  assert.equal(computePointerPercentage(80, 100, 200), 5);
  assert.equal(computePointerPercentage(150, 100, 0), 50);
});

test('getClosestPresetIndex tracks nearest dot stop', () => {
  assert.equal(getClosestPresetIndex(26), 0);
  assert.equal(getClosestPresetIndex(48), 1);
  assert.equal(getClosestPresetIndex(72), 2);
  assert.equal(getClosestPresetIndex(91), 3);
});

test('splitGalleryItems isolates facility rooms from comparison pairs and prioritizes verified cases', () => {
  const items: GalleryItem[] = [
    {
      id: 1,
      title: 'Reception Lounge',
      category: 'Hospital Reception',
      caption: 'Room photo',
      beforeImageUrl: '/img/room1.jpg',
      afterImageUrl: '/img/room1.jpg',
      consentVerified: false,
      isIllustrative: true,
      displayOrder: 1,
    },
    {
      id: 2,
      title: 'Demo Smile Comparison',
      category: 'Before & After Comparison',
      caption: 'Demo',
      beforeImageUrl: '/assets/demo/dental-before-demo.jpg',
      afterImageUrl: '/assets/demo/dental-after-demo.jpg',
      consentVerified: false,
      isIllustrative: true,
      displayOrder: 10,
    },
    {
      id: 3,
      title: 'Verified Crown Case',
      category: 'Restorative',
      caption: 'Consent signed',
      beforeImageUrl: '/img/patient-before.jpg',
      afterImageUrl: '/img/patient-after.jpg',
      consentVerified: true,
      isIllustrative: false,
      displayOrder: 20,
    },
  ];

  const result = splitGalleryItems(items);
  assert.equal(result.facilityPhotos.length, 1);
  assert.equal(result.facilityPhotos[0].title, 'Reception Lounge');
  assert.equal(result.comparisonPairs.length, 2);
  assert.equal(result.comparisonPairs[0].title, 'Verified Crown Case');
  assert.equal(result.comparisonPairs[1].title, 'Demo Smile Comparison');
  assert.equal(result.hasVerifiedPatientPairs, true);
});

test('splitGalleryItems provides illustrative fallback when no comparison pairs exist', () => {
  const result = splitGalleryItems([]);
  assert.equal(result.facilityPhotos.length, 0);
  assert.equal(result.comparisonPairs.length, 1);
  assert.equal(result.comparisonPairs[0].id, FALLBACK_DEMO_COMPARISON.id);
  assert.equal(result.comparisonPairs[0].isIllustrative, true);
  assert.equal(result.hasVerifiedPatientPairs, false);
});
