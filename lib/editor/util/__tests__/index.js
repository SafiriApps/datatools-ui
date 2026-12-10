// @flow

import clone from 'lodash/cloneDeep'

import {
  getSnapToOption,
  RAIL_ROUTING_PROFILES,
  SNAP_TO_OPTIONS,
  sortAndFilterTrips
} from '../'
import {expectArrayToMatchContents} from '../../../../__tests__/test-utils'
import {mockTripWithoutStopTimes} from '../../../../__tests__/test-utils/mock-data/editor'

describe('editor > util > index', () => {
  describe('sortAndFilterTrips', () => {
    it('should sort trips where there are no stop times', () => {
      const mockTrips = [
        clone(mockTripWithoutStopTimes),
        clone(mockTripWithoutStopTimes)
      ]
      mockTrips[0].id = 2
      mockTrips[0].tripId = 'test-trip-id-2'
      expectArrayToMatchContents(
        sortAndFilterTrips(mockTrips, undefined)
          .map(trip => trip.tripId),
        ['test-trip-id-2', 'test-trip-id-1']
      )
    })

    it('should sort trips where one of the trips has no stop times', () => {
      const mockTrips = [
        clone(mockTripWithoutStopTimes),
        clone(mockTripWithoutStopTimes)
      ]
      mockTrips[0].id = 2
      mockTrips[0].tripId = 'test-trip-id-2'
      mockTrips[0].stopTimes.push({
        arrivalTime: 12345,
        departureTime: 12345,
        id: 1,
        shape_dist_traveled: 0,
        stopHeadsign: '',
        stopId: '1',
        stopSequence: 1
      })
      expectArrayToMatchContents(
        sortAndFilterTrips(mockTrips, undefined)
          .map(trip => trip.tripId),
        ['test-trip-id-1', 'test-trip-id-2']
      )
    })

    it('should sort trips where both of the trips have stop times', () => {
      const mockTrips = [
        clone(mockTripWithoutStopTimes),
        clone(mockTripWithoutStopTimes)
      ]
      mockTrips[0].id = 2
      mockTrips[0].tripId = 'test-trip-id-2'
      mockTrips[0].stopTimes.push({
        arrivalTime: 12345,
        departureTime: 12345,
        id: 1,
        shape_dist_traveled: 0,
        stopHeadsign: '',
        stopId: '1',
        stopSequence: 1
      })
      mockTrips[1].stopTimes.push({
        arrivalTime: 45678,
        departureTime: 45678,
        id: 1,
        shape_dist_traveled: 0,
        stopHeadsign: '',
        stopId: '1',
        stopSequence: 1
      })
      expectArrayToMatchContents(
        sortAndFilterTrips(mockTrips, undefined)
          .map(trip => trip.tripId),
        ['test-trip-id-2', 'test-trip-id-1']
      )
    })
  })

  describe('getSnapToOption', () => {
    it('should prefer streets, then rail, then none', () => {
      expect(getSnapToOption(true, false)).toEqual('STREET')
      expect(getSnapToOption(false, false)).toEqual('NONE')
    })

    it('should select the rail option for each rail routing profile', () => {
      Object.keys(RAIL_ROUTING_PROFILES).forEach(option => {
        expect(getSnapToOption(false, RAIL_ROUTING_PROFILES[option])).toEqual(option)
      })
      expect(getSnapToOption(false, 'all_tracks_1000')).toEqual('RAIL_METRE_GAUGE')
    })

    it('should treat followRail of true as any track', () => {
      expect(getSnapToOption(false, true)).toEqual('RAIL')
    })

    it('should offer a label for every rail option', () => {
      Object.keys(RAIL_ROUTING_PROFILES).forEach(option => {
        expect(SNAP_TO_OPTIONS[option]).toBeTruthy()
      })
    })
  })
})
