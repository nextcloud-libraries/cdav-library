/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { defineConfig } from 'vitest/config'

// Kept separate from vite.config.js: the @nextcloud/vite-config library preset
// (dts plugin, browserslist oxc targets) is only meant for builds and breaks vitest.
export default defineConfig({
	test: {
		setupFiles: ['test/setup.js'],
		coverage: {
			include: ['src'],
			provider: 'istanbul',
			reporter: ['json'],
			reportOnFailure: true,
		},
		restoreMocks: true,
		include: [
			'test/unit/**/*.js',
		],
		environment: 'jsdom',
	},
})
