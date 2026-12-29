// SPDX-License-Identifier: Apache-2.0
'use strict';
'require baseclass';
'require ui';

const groupIcons = new Map([
	[ 'dashboard', 'layout-dashboard' ],
	[ 'status', 'activity' ],
	[ 'system', 'settings' ],
	[ 'services', 'blocks' ],
	[ 'network', 'network' ],
	[ 'vpn', 'shield' ],
	[ 'statistics', 'chart-no-axes-combined' ],
	[ 'olsr', 'workflow' ],
	[ 'logout', 'log-out' ]
]);

return baseclass.extend({
	__init__() {
		ui.menu.load().then(tree => this.render(tree)).catch(error => {
			const status = document.querySelector('#ridge-menu-status');

			if (status)
				status.replaceChildren(
					E('div', { 'class': 'alert-message error' }, [
						E('p', {}, [
							_('Could not load navigation.'),
							' ',
							E('button', {
								'class': 'btn',
								'type': 'button',
								'onclick': () => location.reload()
							}, [ _('Reload page') ])
						])
					])
				);

			console.error(error);
		});
	},

	render(tree) {
		const modes = ui.menu.getChildren(tree);
		const currentMode = modes.find(mode => mode.name === L.env.requestpath[0]) || modes[0];

		if (!currentMode)
			return;

		const modeMenu = document.querySelector('#modemenu');
		if (modes.length > 1) {
			modeMenu.replaceChildren(...modes.map(mode =>
				E('li', {}, [ this.link(mode, [ mode.name ], mode === currentMode) ])
			));
			modeMenu.hidden = false;
		}

		const path = L.env.dispatchpath.length ? L.env.dispatchpath : L.env.requestpath;
		const nav = document.querySelector('#topmenu');
		nav.replaceChildren(...ui.menu.getChildren(currentMode).map(group =>
			this.renderGroup(group, currentMode.name, path)
		));
		this.renderTabs(tree, L.env.dispatchpath);

		const toggle = document.querySelector('#ridge-toggle');
		const sidebar = document.querySelector('#ridge-nav');
		toggle.hidden = false;
		toggle.addEventListener('click', () => {
			const expanded = toggle.getAttribute('aria-expanded') === 'true';
			toggle.setAttribute('aria-expanded', String(!expanded));
			sidebar.classList.toggle('ridge-expanded', !expanded);
		});
	},

	link(node, segments, active, label = [ _(node.title) ]) {
		const attributes = { href: L.url(...segments) };
		if (active)
			attributes['aria-current'] = 'page';
		return E('a', attributes, label);
	},

	groupLabel(group) {
		const ns = 'http://www.w3.org/2000/svg';
		const icon = document.createElementNS(ns, 'svg');
		const use = document.createElementNS(ns, 'use');
		const name = groupIcons.get(group.name) || 'panels-top-left';

		icon.setAttribute('class', 'ridge-menu-icon');
		icon.setAttribute('viewBox', '0 0 24 24');
		icon.setAttribute('width', '16');
		icon.setAttribute('height', '16');
		icon.setAttribute('fill', 'none');
		icon.setAttribute('stroke', 'currentColor');
		icon.setAttribute('stroke-width', '1.65');
		icon.setAttribute('stroke-linecap', 'round');
		icon.setAttribute('stroke-linejoin', 'round');
		icon.setAttribute('aria-hidden', 'true');
		icon.setAttribute('focusable', 'false');
		use.setAttribute('href', `${L.media('menu-icons.svg')}#${name}`);
		icon.appendChild(use);

		return [ icon, E('span', {}, [ _(group.title) ]) ];
	},

	renderGroup(group, mode, path) {
		const groupPath = [ mode, group.name ];
		const children = ui.menu.getChildren(group);
		const sectionActive = path[0] === mode && path[1] === group.name;
		const label = this.groupLabel(group);

		if (!children.length)
			return E('li', {}, [ this.link(group, groupPath, sectionActive, label) ]);

		const details = E('details', {}, [
			E('summary', {}, label),
			E('ul', {}, children.map(child =>
				E('li', {}, [ this.link(child, [...groupPath, child.name], sectionActive && path[2] === child.name) ])
			))
		]);
		details.open = sectionActive;
		return E('li', {}, [ details ]);
	},

	renderTabs(tree, path) {
		const container = document.querySelector('#tabmenu');
		let node = tree;
		const segments = [];

		for (const segment of path.slice(0, 3)) {
			node = node.children?.[segment];
			if (!node)
				return;
			segments.push(segment);
		}

		if (segments.length < 3)
			return;

		while (node) {
			const children = ui.menu.getChildren(node);
			if (!children.length)
				break;

			const active = children.find(child => child.name === path[segments.length]);
			container.appendChild(E('ul', { class: 'tabs' }, children.map(child =>
				E('li', { class: `tabmenu-item-${child.name}${child === active ? ' active' : ''}` }, [
					this.link(child, [...segments, child.name], child === active)
				])
			)));
			container.style.display = '';

			node = active;
			if (active)
				segments.push(active.name);
		}
	}
});
