/* global QUnit */
QUnit.config.autostart = false;

sap.ui.require(["ordersapp/test/integration/AllJourneys"
], function () {
	QUnit.start();
});
