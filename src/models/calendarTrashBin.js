/**
 * CDAV Library
 *
 * This library is part of the Nextcloud project
 *
 * SPDX-FileCopyrightText: 2018 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import * as NS from '../utility/namespaceUtility.js'
import * as XMLUtility from '../utility/xmlUtility.js'
import { DavCollection } from './davCollection.js'
import { DeletedCalendarObject } from './deletedCalendarObject.js'

export class CalendarTrashBin extends DavCollection {
	/**
	 * @inheritDoc
	 */
	constructor(...args) {
		super(...args)

		super._registerObjectFactory('text/calendar', DeletedCalendarObject)

		// Type declarations for properties installed dynamically below.
		/**
		 * @type {number | undefined}
		 * @readonly
		 */
		this.retentionDuration

		super._exposeProperty('retentionDuration', NS.NEXTCLOUD, 'trash-bin-retention-duration')
	}

	async findDeletedObjects() {
		const [skeleton] = XMLUtility.getRootSkeleton([NS.IETF_CALDAV, 'calendar-query'])
		skeleton.children.push({
			name: [NS.DAV, 'prop'],
			children: DeletedCalendarObject.getPropFindList()
				.map((p) => ({ name: p })),
		})
		skeleton.children.push({
			name: [NS.IETF_CALDAV, 'filter'],
			children: [{
				name: [NS.IETF_CALDAV, 'comp-filter'],
				attributes: [
					['name', 'VCALENDAR'],
				],
				children: [{
					name: [NS.IETF_CALDAV, 'comp-filter'],
					attributes: [
						['name', 'VEVENT'],
					],
					children: [],
				}],
			}],
		})
		const headers = {
			Depth: '1',
		}
		const body = XMLUtility.serialize(skeleton)
		const response = await this._request.report(this._url + 'objects', headers, body)
		return super._handleMultiStatusResponse(response)
	}

	async restore(uri) {
		// Only allow restoring objects that actually belong to this trash bin.
		// Without this check a caller-supplied uri pointing outside of this
		// collection could be used to move another user's deleted object.
		if (!uri.startsWith(this._url)) {
			throw new Error('Refusing to restore object outside of this trash bin')
		}

		await this._request.move(uri, this._url + 'restore/file')
	}
}
