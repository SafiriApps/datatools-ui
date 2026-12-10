/* globals afterEach, beforeEach, describe, expect, it, jest */

import nock from 'nock'

import {getRailRoutingProfile, polyline, routeWithGraphHopper} from '../valhalla'

describe('scenario-editor > utils > valhalla >', () => {
  let consoleWarnSpy
  let originalGraphHopperPointLimit

  beforeEach(() => {
    consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {})
    originalGraphHopperPointLimit = process.env.GRAPH_HOPPER_POINT_LIMIT
  })

  afterEach(() => {
    consoleWarnSpy.mockRestore()
    nock.cleanAll()
    if (originalGraphHopperPointLimit) {
      process.env.GRAPH_HOPPER_POINT_LIMIT = originalGraphHopperPointLimit
    } else {
      delete process.env.GRAPH_HOPPER_POINT_LIMIT
    }
  })

  describe('rail routing', () => {
    const railPoints = [
      {lat: -6.8249, lng: 39.2830},
      {lat: -6.8845, lng: 39.1252}
    ]
    let originalEnv

    beforeEach(() => {
      originalEnv = process.env
      // The build replaces process.env.GRAPH_HOPPER_ALTERNATES with the list
      // from env.yml (Node's own process.env would turn it into a string).
      process.env = {
        ...originalEnv,
        GRAPH_HOPPER_ALTERNATES: [{
          URL: 'https://rail.example.com/',
          KEY: 'none',
          BBOX: [29.3, -11.8, 40.5, -0.9],
          ROUTING_TYPE: 'RAIL'
        }]
      }
    })

    afterEach(() => {
      process.env = originalEnv
    })

    it('uses any track when followRail is true', () => {
      expect(getRailRoutingProfile(true)).toEqual('all_tracks')
      expect(getRailRoutingProfile('')).toEqual('all_tracks')
      expect(getRailRoutingProfile('all_tracks_1435')).toEqual('all_tracks_1435')
    })

    it('requests the gauge profile from the rail routing server', async () => {
      nock('https://rail.example.com')
        .get('/route')
        .query(query => query.profile === 'all_tracks_1000' && query.key === 'none')
        .reply(200, {paths: []})

      await routeWithGraphHopper(railPoints, false, 'all_tracks_1000')

      expect(nock.isDone()).toBe(true)
    })

    it('requests any track when followRail is true', async () => {
      nock('https://rail.example.com')
        .get('/route')
        .query(query => query.profile === 'all_tracks')
        .reply(200, {paths: []})

      await routeWithGraphHopper(railPoints, false, true)

      expect(nock.isDone()).toBe(true)
    })
  })

  it('falls back to straight individual legs without dropping the final stop', async () => {
    process.env.GRAPH_HOPPER_POINT_LIMIT = '5'
    nock('https://graphhopper.com')
      .get(/\/api\/1\/route.*/)
      .times(12)
      .reply(200, {paths: []})

    const points = Array.from({length: 10}, (_, i) => ({
      lat: i + 0.25,
      lng: i
    }))

    const result = await polyline(points, true)

    expect(result).toHaveLength(points.length - 1)
    expect(result[0]).toEqual([[0, 0.25], [1, 1.25]])
    expect(result[result.length - 1]).toEqual([[8, 8.25], [9, 9.25]])
    expect(nock.isDone()).toBe(true)
  })
})
