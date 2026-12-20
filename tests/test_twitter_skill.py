import os
from pathlib import Path
import runpy
import unittest
from unittest.mock import Mock, patch


class TwitterSkillTests(unittest.TestCase):
    def setUp(self):
        root = Path(__file__).resolve().parents[1]
        path = Path("skills/hot-monitor/scripts/search_twitter.py")
        self.scripts = [runpy.run_path(str(folder / path)) for folder in (root, root / ".claude")]

    @patch.dict(os.environ, {"BLIPBIRD_API_KEY": "new", "TWITTER_API_KEY": "old"}, clear=True)
    @patch("requests.get")
    def test_timeline_trends_and_cursor(self, get):
        post = {"id": "1", "text": "News", "author": {"userName": "lab"}}
        for script in self.scripts:
            get.reset_mock()
            get.return_value = Mock(status_code=200)
            get.return_value.json.side_effect = [
                {"data": {"tweets": [post], "pin_tweet": post}},
                {"trends": ["AI"]},
                {"tweets": [post], "has_next_page": True, "next_cursor": "next"},
            ]
            self.assertEqual([p["sourceId"] for p in script["get_user_tweets"]("lab")], ["1"])
            self.assertEqual(script["get_trends"](), ["AI"])
            self.assertEqual(script["fetch_page"]("ai", "Top", "prev"), ([post], "next"))
            self.assertEqual(get.call_args.kwargs["params"]["cursor"], "prev")
            for call in get.call_args_list:
                self.assertTrue(call.args[0].startswith("https://api.blipbird.com/twitter/"))
                self.assertEqual(call.kwargs["headers"]["X-API-Key"], "new")
                self.assertFalse(call.kwargs["allow_redirects"])

    @patch.dict(os.environ, {"TWITTER_API_KEY": "old"}, clear=True)
    @patch("requests.get")
    def test_legacy_error_does_not_change_hosts(self, get):
        for script in self.scripts:
            get.reset_mock()
            get.return_value = Mock(status_code=200)
            get.return_value.json.return_value = {"status": "error"}
            with self.assertRaises(RuntimeError):
                script["get_trends"]()
            get.assert_called_once()
            self.assertTrue(get.call_args.args[0].startswith("https://api.twitterapi.io/"))
