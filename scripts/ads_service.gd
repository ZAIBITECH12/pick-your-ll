extends RefCounted
## Test-mode rewarded-ad adapter and consent rules.
## No live ad requests are made. Official Google AdMob test IDs are configured here;
## the rewarded ad overlay is simulated locally and only ever grants optional bonus content.

const TEST_MODE := true
const ADMOB_TEST_APP_ID := "ca-app-pub-3940256099942544~3347511713"
const ADMOB_TEST_REWARDED_UNIT_ID := "ca-app-pub-3940256099942544/5224354917"
const TEST_REWARDED_DURATION := 5.0

const CONSENT_UNKNOWN := "unknown"
const CONSENT_PERSONALIZED := "personalized"
const CONSENT_NON_PERSONALIZED := "non_personalized"
const CONSENT_NONE := "none"
const CONSENT_VALUES := [
	CONSENT_UNKNOWN,
	CONSENT_PERSONALIZED,
	CONSENT_NON_PERSONALIZED,
	CONSENT_NONE,
]


func is_test_mode() -> bool:
	return TEST_MODE


func test_config() -> Dictionary:
	return {
		"testMode": TEST_MODE,
		"appId": ADMOB_TEST_APP_ID,
		"rewardedUnitId": ADMOB_TEST_REWARDED_UNIT_ID,
		"simulatedDurationSeconds": TEST_REWARDED_DURATION,
	}


func is_valid_consent(value: String) -> bool:
	return CONSENT_VALUES.has(value)


func consent_allows_ads(consent: String) -> bool:
	return consent == CONSENT_PERSONALIZED or consent == CONSENT_NON_PERSONALIZED


func consent_status_key(consent: String) -> String:
	if consent == CONSENT_PERSONALIZED:
		return "ui.consent.status.personalized"
	if consent == CONSENT_NON_PERSONALIZED:
		return "ui.consent.status.non_personalized"
	if consent == CONSENT_NONE:
		return "ui.consent.status.none"
	return "ui.consent.status.unknown"


func consent_option_key(consent: String) -> String:
	if consent == CONSENT_PERSONALIZED:
		return "ui.consent.personalized"
	if consent == CONSENT_NON_PERSONALIZED:
		return "ui.consent.non_personalized"
	return "ui.consent.none"


func can_request_rewarded_ad(consent: String) -> bool:
	return test_mode_safe() and consent_allows_ads(consent)


func test_mode_safe() -> bool:
	# Guardrail: rewarded ads are only ever requested from the optional Bonus screen.
	return TEST_MODE


func create_test_session(reward_id: String) -> Dictionary:
	return {
		"rewardId": reward_id,
		"testMode": TEST_MODE,
		"appId": ADMOB_TEST_APP_ID,
		"rewardedUnitId": ADMOB_TEST_REWARDED_UNIT_ID,
		"durationSeconds": TEST_REWARDED_DURATION,
		"liveRequest": false,
	}


func static_rewarded_unit_id() -> String:
	return ADMOB_TEST_REWARDED_UNIT_ID


func static_app_id() -> String:
	return ADMOB_TEST_APP_ID
