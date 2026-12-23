// 本文件由 scripts/generate-ncm-modules.mjs 自动生成，请勿手动编辑。
// 当前对应 NeteaseCloudMusicApi 4.34.1；升级依赖后请执行：bun run generate:ncm

import m0 from "../node_modules/NeteaseCloudMusicApi/module/simi_playlist.js";
import m1 from "../node_modules/NeteaseCloudMusicApi/module/voicelist_list_search.js";
import m2 from "../node_modules/NeteaseCloudMusicApi/module/playlist_cover_update.js";
import m3 from "../node_modules/NeteaseCloudMusicApi/module/topic_detail_event_hot.js";
import m4 from "../node_modules/NeteaseCloudMusicApi/module/listen_data_report.js";
import m5 from "../node_modules/NeteaseCloudMusicApi/module/user_event.js";
import m6 from "../node_modules/NeteaseCloudMusicApi/module/record_recent_song.js";
import m7 from "../node_modules/NeteaseCloudMusicApi/module/search_lyric.js";
import m8 from "../node_modules/NeteaseCloudMusicApi/module/artist_sublist.js";
import m9 from "../node_modules/NeteaseCloudMusicApi/module/related_playlist.js";
import m10 from "../node_modules/NeteaseCloudMusicApi/module/msg_forwards.js";
import m11 from "../node_modules/NeteaseCloudMusicApi/module/personalized.js";
import m12 from "../node_modules/NeteaseCloudMusicApi/module/msg_private_history.js";
import m13 from "../node_modules/NeteaseCloudMusicApi/module/thinktank_audit_resource_detail.js";
import m14 from "../node_modules/NeteaseCloudMusicApi/module/sati_resource_list.js";
import m15 from "../node_modules/NeteaseCloudMusicApi/module/yunbei_receipt.js";
import m16 from "../node_modules/NeteaseCloudMusicApi/module/artist_sub.js";
import m17 from "../node_modules/NeteaseCloudMusicApi/module/login_refresh.js";
import m18 from "../node_modules/NeteaseCloudMusicApi/module/vip_sign_history.js";
import m19 from "../node_modules/NeteaseCloudMusicApi/module/lbs_city_code.js";
import m20 from "../node_modules/NeteaseCloudMusicApi/module/artist_fans.js";
import m21 from "../node_modules/NeteaseCloudMusicApi/module/song_url_v1.js";
import m22 from "../node_modules/NeteaseCloudMusicApi/module/comment_dj.js";
import m23 from "../node_modules/NeteaseCloudMusicApi/module/dj_toplist_hours.js";
import m24 from "../node_modules/NeteaseCloudMusicApi/module/voice_upload.js";
import m25 from "../node_modules/NeteaseCloudMusicApi/module/user_mutualfollow_get.js";
import m26 from "../node_modules/NeteaseCloudMusicApi/module/user_update.js";
import m27 from "../node_modules/NeteaseCloudMusicApi/module/hot_topic.js";
import m28 from "../node_modules/NeteaseCloudMusicApi/module/aidj_content_rcmd.js";
import m29 from "../node_modules/NeteaseCloudMusicApi/module/check_music.js";
import m30 from "../node_modules/NeteaseCloudMusicApi/module/broadcast_channel_list.js";
import m31 from "../node_modules/NeteaseCloudMusicApi/module/vip_tasks_v1.js";
import m32 from "../node_modules/NeteaseCloudMusicApi/module/playlist_category_list.js";
import m33 from "../node_modules/NeteaseCloudMusicApi/module/playlist_track_delete.js";
import m34 from "../node_modules/NeteaseCloudMusicApi/module/yunbei_rcmd_song.js";
import m35 from "../node_modules/NeteaseCloudMusicApi/module/personalized_newsong.js";
import m36 from "../node_modules/NeteaseCloudMusicApi/module/sati_timescene_resources_get.js";
import m37 from "../node_modules/NeteaseCloudMusicApi/module/artist_new_mv.js";
import m38 from "../node_modules/NeteaseCloudMusicApi/module/personal_fm.js";
import m39 from "../node_modules/NeteaseCloudMusicApi/module/search_hot.js";
import m40 from "../node_modules/NeteaseCloudMusicApi/module/event_forward.js";
import m41 from "../node_modules/NeteaseCloudMusicApi/module/search.js";
import m42 from "../node_modules/NeteaseCloudMusicApi/module/fans_group_detail.js";
import m43 from "../node_modules/NeteaseCloudMusicApi/module/voicelist_search.js";
import m44 from "../node_modules/NeteaseCloudMusicApi/module/register_anonimous.js";
import m45 from "../node_modules/NeteaseCloudMusicApi/module/user_cloud.js";
import m46 from "../node_modules/NeteaseCloudMusicApi/module/yunbei_task_finish.js";
import m47 from "../node_modules/NeteaseCloudMusicApi/module/user_replacephone.js";
import m48 from "../node_modules/NeteaseCloudMusicApi/module/dj_difm_channel_unsubscribe.js";
import m49 from "../node_modules/NeteaseCloudMusicApi/module/comment_hot.js";
import m50 from "../node_modules/NeteaseCloudMusicApi/module/voice_delete.js";
import m51 from "../node_modules/NeteaseCloudMusicApi/module/dj_difm_playing_tracks_list.js";
import m52 from "../node_modules/NeteaseCloudMusicApi/module/dj_radio_hot.js";
import m53 from "../node_modules/NeteaseCloudMusicApi/module/style_list.js";
import m54 from "../node_modules/NeteaseCloudMusicApi/module/album.js";
import m55 from "../node_modules/NeteaseCloudMusicApi/module/user_social_status_support.js";
import m56 from "../node_modules/NeteaseCloudMusicApi/module/comment_event.js";
import m57 from "../node_modules/NeteaseCloudMusicApi/module/dj_difm_all_style_channel.js";
import m58 from "../node_modules/NeteaseCloudMusicApi/module/digitalAlbum_sales.js";
import m59 from "../node_modules/NeteaseCloudMusicApi/module/video_timeline_recommend.js";
import m60 from "../node_modules/NeteaseCloudMusicApi/module/song_detail.js";
import m61 from "../node_modules/NeteaseCloudMusicApi/module/calendar.js";
import m62 from "../node_modules/NeteaseCloudMusicApi/module/nickname_check.js";
import m63 from "../node_modules/NeteaseCloudMusicApi/module/dj_banner.js";
import m64 from "../node_modules/NeteaseCloudMusicApi/module/fm_trash.js";
import m65 from "../node_modules/NeteaseCloudMusicApi/module/artist_top_song.js";
import m66 from "../node_modules/NeteaseCloudMusicApi/module/api.js";
import m67 from "../node_modules/NeteaseCloudMusicApi/module/simi_mv.js";
import m68 from "../node_modules/NeteaseCloudMusicApi/module/search_match.js";
import m69 from "../node_modules/NeteaseCloudMusicApi/module/album_detail_dynamic.js";
import m70 from "../node_modules/NeteaseCloudMusicApi/module/starpick_comments_summary.js";
import m71 from "../node_modules/NeteaseCloudMusicApi/module/fans_group_user_groups.js";
import m72 from "../node_modules/NeteaseCloudMusicApi/module/yunbei.js";
import m73 from "../node_modules/NeteaseCloudMusicApi/module/artist_new_song.js";
import m74 from "../node_modules/NeteaseCloudMusicApi/module/song_singledownlist.js";
import m75 from "../node_modules/NeteaseCloudMusicApi/module/user_followeds.js";
import m76 from "../node_modules/NeteaseCloudMusicApi/module/send_text.js";
import m77 from "../node_modules/NeteaseCloudMusicApi/module/musician_vip_tasks.js";
import m78 from "../node_modules/NeteaseCloudMusicApi/module/comment_hotwall_square_info.js";
import m79 from "../node_modules/NeteaseCloudMusicApi/module/history_recommend_songs.js";
import m80 from "../node_modules/NeteaseCloudMusicApi/module/yunbei_today.js";
import m81 from "../node_modules/NeteaseCloudMusicApi/module/listen_data_realtime_report.js";
import m82 from "../node_modules/NeteaseCloudMusicApi/module/comment_hug_list.js";
import m83 from "../node_modules/NeteaseCloudMusicApi/module/artist_songs.js";
import m84 from "../node_modules/NeteaseCloudMusicApi/module/playlist_name_update.js";
import m85 from "../node_modules/NeteaseCloudMusicApi/module/threshold_detail_get.js";
import m86 from "../node_modules/NeteaseCloudMusicApi/module/rep_ugc_exam_submit.js";
import m87 from "../node_modules/NeteaseCloudMusicApi/module/song_download_url.js";
import m88 from "../node_modules/NeteaseCloudMusicApi/module/dj_difm_channel_subscribe.js";
import m89 from "../node_modules/NeteaseCloudMusicApi/module/top_song.js";
import m90 from "../node_modules/NeteaseCloudMusicApi/module/search_suggest.js";
import m91 from "../node_modules/NeteaseCloudMusicApi/module/msg_comments.js";
import m92 from "../node_modules/NeteaseCloudMusicApi/module/dj_sublist.js";
import m93 from "../node_modules/NeteaseCloudMusicApi/module/listentogether_sync_playlist_get.js";
import m94 from "../node_modules/NeteaseCloudMusicApi/module/device_kickoff.js";
import m95 from "../node_modules/NeteaseCloudMusicApi/module/voicelist_detail.js";
import m96 from "../node_modules/NeteaseCloudMusicApi/module/song_dynamic_cover.js";
import m97 from "../node_modules/NeteaseCloudMusicApi/module/album_list_style.js";
import m98 from "../node_modules/NeteaseCloudMusicApi/module/musician_tasks_new.js";
import m99 from "../node_modules/NeteaseCloudMusicApi/module/voicelist_trans.js";
import m100 from "../node_modules/NeteaseCloudMusicApi/module/yunbei_rcmd_song_history.js";
import m101 from "../node_modules/NeteaseCloudMusicApi/module/listentogether_accept.js";
import m102 from "../node_modules/NeteaseCloudMusicApi/module/resource_like.js";
import m103 from "../node_modules/NeteaseCloudMusicApi/module/playlist_detail_rcmd_get.js";
import m104 from "../node_modules/NeteaseCloudMusicApi/module/top_playlist_highquality.js";
import m105 from "../node_modules/NeteaseCloudMusicApi/module/ugc_mv_get.js";
import m106 from "../node_modules/NeteaseCloudMusicApi/module/ugc_artist_search.js";
import m107 from "../node_modules/NeteaseCloudMusicApi/module/user_cloud_del.js";
import m108 from "../node_modules/NeteaseCloudMusicApi/module/song_red_count.js";
import m109 from "../node_modules/NeteaseCloudMusicApi/module/recommend_songs_v1.js";
import m110 from "../node_modules/NeteaseCloudMusicApi/module/song_lyrics_mark_add.js";
import m111 from "../node_modules/NeteaseCloudMusicApi/module/comment_new.js";
import m112 from "../node_modules/NeteaseCloudMusicApi/module/mlog_url.js";
import m113 from "../node_modules/NeteaseCloudMusicApi/module/user_dj.js";
import m114 from "../node_modules/NeteaseCloudMusicApi/module/listentogether_room_create.js";
import m115 from "../node_modules/NeteaseCloudMusicApi/module/device_list.js";
import m116 from "../node_modules/NeteaseCloudMusicApi/module/dj_recommend.js";
import m117 from "../node_modules/NeteaseCloudMusicApi/module/fans_group_feed_recommend.js";
import m118 from "../node_modules/NeteaseCloudMusicApi/module/captcha_verify.js";
import m119 from "../node_modules/NeteaseCloudMusicApi/module/video_detail_info.js";
import m120 from "../node_modules/NeteaseCloudMusicApi/module/likelist.js";
import m121 from "../node_modules/NeteaseCloudMusicApi/module/sign_happy_info.js";
import m122 from "../node_modules/NeteaseCloudMusicApi/module/banner.js";
import m123 from "../node_modules/NeteaseCloudMusicApi/module/playlist_update.js";
import m124 from "../node_modules/NeteaseCloudMusicApi/module/audio_match.js";
import m125 from "../node_modules/NeteaseCloudMusicApi/module/ugc_album_get.js";
import m126 from "../node_modules/NeteaseCloudMusicApi/module/listentogether_status.js";
import m127 from "../node_modules/NeteaseCloudMusicApi/module/playlist_delete.js";
import m128 from "../node_modules/NeteaseCloudMusicApi/module/artist_detail_dynamic.js";
import m129 from "../node_modules/NeteaseCloudMusicApi/module/verify_getQr.js";
import m130 from "../node_modules/NeteaseCloudMusicApi/module/artists.js";
import m131 from "../node_modules/NeteaseCloudMusicApi/module/simi_song.js";
import m132 from "../node_modules/NeteaseCloudMusicApi/module/dj_category_recommend.js";
import m133 from "../node_modules/NeteaseCloudMusicApi/module/recommend_resource.js";
import m134 from "../node_modules/NeteaseCloudMusicApi/module/login_qr_check.js";
import m135 from "../node_modules/NeteaseCloudMusicApi/module/rep_ugc_user_collect-vip.js";
import m136 from "../node_modules/NeteaseCloudMusicApi/module/homepage_block_page.js";
import m137 from "../node_modules/NeteaseCloudMusicApi/module/dj_recommend_type.js";
import m138 from "../node_modules/NeteaseCloudMusicApi/module/top_artists.js";
import m139 from "../node_modules/NeteaseCloudMusicApi/module/comment_floor.js";
import m140 from "../node_modules/NeteaseCloudMusicApi/module/song_chorus.js";
import m141 from "../node_modules/NeteaseCloudMusicApi/module/countries_code_list.js";
import m142 from "../node_modules/NeteaseCloudMusicApi/module/comment_report.js";
import m143 from "../node_modules/NeteaseCloudMusicApi/module/topic_detail.js";
import m144 from "../node_modules/NeteaseCloudMusicApi/module/dj_personalize_recommend.js";
import m145 from "../node_modules/NeteaseCloudMusicApi/module/artist_new_song_playall.js";
import m146 from "../node_modules/NeteaseCloudMusicApi/module/mlog_music_rcmd.js";
import m147 from "../node_modules/NeteaseCloudMusicApi/module/artist_follow_count.js";
import m148 from "../node_modules/NeteaseCloudMusicApi/module/playlist_detail_dynamic.js";
import m149 from "../node_modules/NeteaseCloudMusicApi/module/user_cloud_detail.js";
import m150 from "../node_modules/NeteaseCloudMusicApi/module/song_copyright_rcmd.js";
import m151 from "../node_modules/NeteaseCloudMusicApi/module/song_lyrics_mark_user_page.js";
import m152 from "../node_modules/NeteaseCloudMusicApi/module/sati_resource_list_more.js";
import m153 from "../node_modules/NeteaseCloudMusicApi/module/send_album.js";
import m154 from "../node_modules/NeteaseCloudMusicApi/module/playlist_hot.js";
import m155 from "../node_modules/NeteaseCloudMusicApi/module/mv_detail.js";
import m156 from "../node_modules/NeteaseCloudMusicApi/module/comment_default_text.js";
import m157 from "../node_modules/NeteaseCloudMusicApi/module/event_privacy.js";
import m158 from "../node_modules/NeteaseCloudMusicApi/module/captcha_safe_sent.js";
import m159 from "../node_modules/NeteaseCloudMusicApi/module/digitalAlbum_purchased.js";
import m160 from "../node_modules/NeteaseCloudMusicApi/module/dj_detail.js";
import m161 from "../node_modules/NeteaseCloudMusicApi/module/album_sub.js";
import m162 from "../node_modules/NeteaseCloudMusicApi/module/ugc_song_get.js";
import m163 from "../node_modules/NeteaseCloudMusicApi/module/scrobble.js";
import m164 from "../node_modules/NeteaseCloudMusicApi/module/song_simi_get.js";
import m165 from "../node_modules/NeteaseCloudMusicApi/module/vip_timemachine.js";
import m166 from "../node_modules/NeteaseCloudMusicApi/module/daily_signin.js";
import m167 from "../node_modules/NeteaseCloudMusicApi/module/song_wiki_summary.js";
import m168 from "../node_modules/NeteaseCloudMusicApi/module/personalized_djprogram.js";
import m169 from "../node_modules/NeteaseCloudMusicApi/module/playlist_tags_update.js";
import m170 from "../node_modules/NeteaseCloudMusicApi/module/artist_detail.js";
import m171 from "../node_modules/NeteaseCloudMusicApi/module/dj_toplist_popular.js";
import m172 from "../node_modules/NeteaseCloudMusicApi/module/dj_subscriber.js";
import m173 from "../node_modules/NeteaseCloudMusicApi/module/user_follows.js";
import m174 from "../node_modules/NeteaseCloudMusicApi/module/cellphone_existence_check.js";
import m175 from "../node_modules/NeteaseCloudMusicApi/module/user_subcount.js";
import m176 from "../node_modules/NeteaseCloudMusicApi/module/login.js";
import m177 from "../node_modules/NeteaseCloudMusicApi/module/dj_toplist_newcomer.js";
import m178 from "../node_modules/NeteaseCloudMusicApi/module/mv_sublist.js";
import m179 from "../node_modules/NeteaseCloudMusicApi/module/playmode_intelligence_list.js";
import m180 from "../node_modules/NeteaseCloudMusicApi/module/recommend_songs.js";
import m181 from "../node_modules/NeteaseCloudMusicApi/module/recommend_songs_dislike.js";
import m182 from "../node_modules/NeteaseCloudMusicApi/module/captcha_sent.js";
import m183 from "../node_modules/NeteaseCloudMusicApi/module/song_music_detail.js";
import m184 from "../node_modules/NeteaseCloudMusicApi/module/personal_fm_mode.js";
import m185 from "../node_modules/NeteaseCloudMusicApi/module/simi_artist.js";
import m186 from "../node_modules/NeteaseCloudMusicApi/module/fanscenter_basicinfo_province_get.js";
import m187 from "../node_modules/NeteaseCloudMusicApi/module/mv_detail_info.js";
import m188 from "../node_modules/NeteaseCloudMusicApi/module/toplist.js";
import m189 from "../node_modules/NeteaseCloudMusicApi/module/yunbei_sign.js";
import m190 from "../node_modules/NeteaseCloudMusicApi/module/history_recommend_songs_detail.js";
import m191 from "../node_modules/NeteaseCloudMusicApi/module/artist_new_song_mv_list_v2.js";
import m192 from "../node_modules/NeteaseCloudMusicApi/module/album_new.js";
import m193 from "../node_modules/NeteaseCloudMusicApi/module/rep_ugc_exam_question_single_get.js";
import m194 from "../node_modules/NeteaseCloudMusicApi/module/send_song.js";
import m195 from "../node_modules/NeteaseCloudMusicApi/module/related_allvideo.js";
import m196 from "../node_modules/NeteaseCloudMusicApi/module/video_group_list.js";
import m197 from "../node_modules/NeteaseCloudMusicApi/module/vip_tasks.js";
import m198 from "../node_modules/NeteaseCloudMusicApi/module/rep_ugc_user_sign.js";
import m199 from "../node_modules/NeteaseCloudMusicApi/module/yunbei_info.js";
import m200 from "../node_modules/NeteaseCloudMusicApi/module/artist_list.js";
import m201 from "../node_modules/NeteaseCloudMusicApi/module/song_lyrics_mark_del.js";
import m202 from "../node_modules/NeteaseCloudMusicApi/module/playlist_create.js";
import m203 from "../node_modules/NeteaseCloudMusicApi/module/relay_play_state_submit.js";
import m204 from "../node_modules/NeteaseCloudMusicApi/module/playlist_import_name_task_create.js";
import m205 from "../node_modules/NeteaseCloudMusicApi/module/playlist_tracks.js";
import m206 from "../node_modules/NeteaseCloudMusicApi/module/djRadio_top.js";
import m207 from "../node_modules/NeteaseCloudMusicApi/module/weblog.js";
import m208 from "../node_modules/NeteaseCloudMusicApi/module/user_medal.js";
import m209 from "../node_modules/NeteaseCloudMusicApi/module/song_like_check.js";
import m210 from "../node_modules/NeteaseCloudMusicApi/module/playlist_highquality_tags.js";
import m211 from "../node_modules/NeteaseCloudMusicApi/module/summary_annual.js";
import m212 from "../node_modules/NeteaseCloudMusicApi/module/musician_data_overview.js";
import m213 from "../node_modules/NeteaseCloudMusicApi/module/vip_growthpoint_get.js";
import m214 from "../node_modules/NeteaseCloudMusicApi/module/lyric.js";
import m215 from "../node_modules/NeteaseCloudMusicApi/module/mv_all.js";
import m216 from "../node_modules/NeteaseCloudMusicApi/module/sheet_preview.js";
import m217 from "../node_modules/NeteaseCloudMusicApi/module/user_playlist_create.js";
import m218 from "../node_modules/NeteaseCloudMusicApi/module/comment.js";
import m219 from "../node_modules/NeteaseCloudMusicApi/module/dj_catelist.js";
import m220 from "../node_modules/NeteaseCloudMusicApi/module/style_preference.js";
import m221 from "../node_modules/NeteaseCloudMusicApi/module/yunbei_tasks.js";
import m222 from "../node_modules/NeteaseCloudMusicApi/module/album_detail.js";
import m223 from "../node_modules/NeteaseCloudMusicApi/module/rep_ugc_activity_collect.js";
import m224 from "../node_modules/NeteaseCloudMusicApi/module/album_songsaleboard.js";
import m225 from "../node_modules/NeteaseCloudMusicApi/module/listentogether_room_check.js";
import m226 from "../node_modules/NeteaseCloudMusicApi/module/sati_resource_sub_list.js";
import m227 from "../node_modules/NeteaseCloudMusicApi/module/dj_category_excludehot.js";
import m228 from "../node_modules/NeteaseCloudMusicApi/module/musician_play_trend.js";
import m229 from "../node_modules/NeteaseCloudMusicApi/module/song_wiki_info.js";
import m230 from "../node_modules/NeteaseCloudMusicApi/module/voice_detail.js";
import m231 from "../node_modules/NeteaseCloudMusicApi/module/search_default.js";
import m232 from "../node_modules/NeteaseCloudMusicApi/module/fanscenter_overview_get.js";
import m233 from "../node_modules/NeteaseCloudMusicApi/module/fans_group_user_group_detail.js";
import m234 from "../node_modules/NeteaseCloudMusicApi/module/playlist_subscribers.js";
import m235 from "../node_modules/NeteaseCloudMusicApi/module/login_qr_key.js";
import m236 from "../node_modules/NeteaseCloudMusicApi/module/user_comment_history.js";
import m237 from "../node_modules/NeteaseCloudMusicApi/module/share_resource.js";
import m238 from "../node_modules/NeteaseCloudMusicApi/module/rep_ugc_exam_result_get.js";
import m239 from "../node_modules/NeteaseCloudMusicApi/module/artist_mv.js";
import m240 from "../node_modules/NeteaseCloudMusicApi/module/vip_info_v2.js";
import m241 from "../node_modules/NeteaseCloudMusicApi/module/toplist_detail.js";
import m242 from "../node_modules/NeteaseCloudMusicApi/module/mv_url.js";
import m243 from "../node_modules/NeteaseCloudMusicApi/module/program_recommend.js";
import m244 from "../node_modules/NeteaseCloudMusicApi/module/cloud_match.js";
import m245 from "../node_modules/NeteaseCloudMusicApi/module/video_url.js";
import m246 from "../node_modules/NeteaseCloudMusicApi/module/dj_paygift.js";
import m247 from "../node_modules/NeteaseCloudMusicApi/module/search_song_list_page.js";
import m248 from "../node_modules/NeteaseCloudMusicApi/module/listentogether_end.js";
import m249 from "../node_modules/NeteaseCloudMusicApi/module/broadcast_channel_collect_list.js";
import m250 from "../node_modules/NeteaseCloudMusicApi/module/follow.js";
import m251 from "../node_modules/NeteaseCloudMusicApi/module/dj_difm_subscribe_channels_get.js";
import m252 from "../node_modules/NeteaseCloudMusicApi/module/recent_listen_list.js";
import m253 from "../node_modules/NeteaseCloudMusicApi/module/pl_count.js";
import m254 from "../node_modules/NeteaseCloudMusicApi/module/playlist_catlist.js";
import m255 from "../node_modules/NeteaseCloudMusicApi/module/cloud_lyric_get.js";
import m256 from "../node_modules/NeteaseCloudMusicApi/module/record_recent_video.js";
import m257 from "../node_modules/NeteaseCloudMusicApi/module/msg_private.js";
import m258 from "../node_modules/NeteaseCloudMusicApi/module/mv_exclusive_rcmd.js";
import m259 from "../node_modules/NeteaseCloudMusicApi/module/musician_tasks.js";
import m260 from "../node_modules/NeteaseCloudMusicApi/module/user_event_all.js";
import m261 from "../node_modules/NeteaseCloudMusicApi/module/style_artist.js";
import m262 from "../node_modules/NeteaseCloudMusicApi/module/record_recent_dj.js";
import m263 from "../node_modules/NeteaseCloudMusicApi/module/video_detail.js";
import m264 from "../node_modules/NeteaseCloudMusicApi/module/search_hot_detail.js";
import m265 from "../node_modules/NeteaseCloudMusicApi/module/song_url_v1_302.js";
import m266 from "../node_modules/NeteaseCloudMusicApi/module/cloud.js";
import m267 from "../node_modules/NeteaseCloudMusicApi/module/comment_like.js";
import m268 from "../node_modules/NeteaseCloudMusicApi/module/banner_v3.js";
import m269 from "../node_modules/NeteaseCloudMusicApi/module/video_category_list.js";
import m270 from "../node_modules/NeteaseCloudMusicApi/module/song_monthdownlist.js";
import m271 from "../node_modules/NeteaseCloudMusicApi/module/listen_data_today_song.js";
import m272 from "../node_modules/NeteaseCloudMusicApi/module/dislike_list.js";
import m273 from "../node_modules/NeteaseCloudMusicApi/module/dj_program_toplist_hours.js";
import m274 from "../node_modules/NeteaseCloudMusicApi/module/top_playlist.js";
import m275 from "../node_modules/NeteaseCloudMusicApi/module/song_purchased.js";
import m276 from "../node_modules/NeteaseCloudMusicApi/module/cloudsearch.js";
import m277 from "../node_modules/NeteaseCloudMusicApi/module/ugc_detail.js";
import m278 from "../node_modules/NeteaseCloudMusicApi/module/event_del.js";
import m279 from "../node_modules/NeteaseCloudMusicApi/module/song_download_url_v1.js";
import m280 from "../node_modules/NeteaseCloudMusicApi/module/mlog_mycollect.js";
import m281 from "../node_modules/NeteaseCloudMusicApi/module/user_bindingcellphone.js";
import m282 from "../node_modules/NeteaseCloudMusicApi/module/mv_sub.js";
import m283 from "../node_modules/NeteaseCloudMusicApi/module/dj_category_list.js";
import m284 from "../node_modules/NeteaseCloudMusicApi/module/playlist_import_task_status.js";
import m285 from "../node_modules/NeteaseCloudMusicApi/module/dj_hot.js";
import m286 from "../node_modules/NeteaseCloudMusicApi/module/artist_video.js";
import m287 from "../node_modules/NeteaseCloudMusicApi/module/voice_lyric.js";
import m288 from "../node_modules/NeteaseCloudMusicApi/module/user_record.js";
import m289 from "../node_modules/NeteaseCloudMusicApi/module/video_sub.js";
import m290 from "../node_modules/NeteaseCloudMusicApi/module/video_group.js";
import m291 from "../node_modules/NeteaseCloudMusicApi/module/thinktank_audit_resource_update.js";
import m292 from "../node_modules/NeteaseCloudMusicApi/module/voicelist_list.js";
import m293 from "../node_modules/NeteaseCloudMusicApi/module/toplist_artist.js";
import m294 from "../node_modules/NeteaseCloudMusicApi/module/playlist_subscribe.js";
import m295 from "../node_modules/NeteaseCloudMusicApi/module/activate_init_profile.js";
import m296 from "../node_modules/NeteaseCloudMusicApi/module/yunbei_expense.js";
import m297 from "../node_modules/NeteaseCloudMusicApi/module/search_suggest_pc.js";
import m298 from "../node_modules/NeteaseCloudMusicApi/module/captcha_sent_v1.js";
import m299 from "../node_modules/NeteaseCloudMusicApi/module/song_order_update.js";
import m300 from "../node_modules/NeteaseCloudMusicApi/module/simi_user.js";
import m301 from "../node_modules/NeteaseCloudMusicApi/module/user_detail.js";
import m302 from "../node_modules/NeteaseCloudMusicApi/module/ugc_artist_get.js";
import m303 from "../node_modules/NeteaseCloudMusicApi/module/sheet_list.js";
import m304 from "../node_modules/NeteaseCloudMusicApi/module/logout.js";
import m305 from "../node_modules/NeteaseCloudMusicApi/module/rep_ugc_user_get.js";
import m306 from "../node_modules/NeteaseCloudMusicApi/module/recommend_category_configs.js";
import m307 from "../node_modules/NeteaseCloudMusicApi/module/top_album.js";
import m308 from "../node_modules/NeteaseCloudMusicApi/module/eapi_decrypt.js";
import m309 from "../node_modules/NeteaseCloudMusicApi/module/deviceinfo_center_upload.js";
import m310 from "../node_modules/NeteaseCloudMusicApi/module/playlist_track_add.js";
import m311 from "../node_modules/NeteaseCloudMusicApi/module/style_detail.js";
import m312 from "../node_modules/NeteaseCloudMusicApi/module/lyric_new.js";
import m313 from "../node_modules/NeteaseCloudMusicApi/module/playmode_song_vector.js";
import m314 from "../node_modules/NeteaseCloudMusicApi/module/voicelist_my_created.js";
import m315 from "../node_modules/NeteaseCloudMusicApi/module/user_playlist.js";
import m316 from "../node_modules/NeteaseCloudMusicApi/module/dj_toplist.js";
import m317 from "../node_modules/NeteaseCloudMusicApi/module/cloud_upload_complete.js";
import m318 from "../node_modules/NeteaseCloudMusicApi/module/musician_cloudbean.js";
import m319 from "../node_modules/NeteaseCloudMusicApi/module/comment_album.js";
import m320 from "../node_modules/NeteaseCloudMusicApi/module/vip_growthpoint_getall.js";
import m321 from "../node_modules/NeteaseCloudMusicApi/module/user_level.js";
import m322 from "../node_modules/NeteaseCloudMusicApi/module/broadcast_channel_currentinfo.js";
import m323 from "../node_modules/NeteaseCloudMusicApi/module/signin_progress.js";
import m324 from "../node_modules/NeteaseCloudMusicApi/module/event.js";
import m325 from "../node_modules/NeteaseCloudMusicApi/module/song_cloud_download.js";
import m326 from "../node_modules/NeteaseCloudMusicApi/module/musician_sign.js";
import m327 from "../node_modules/NeteaseCloudMusicApi/module/personalized_privatecontent.js";
import m328 from "../node_modules/NeteaseCloudMusicApi/module/comment_music.js";
import m329 from "../node_modules/NeteaseCloudMusicApi/module/dj_program_detail.js";
import m330 from "../node_modules/NeteaseCloudMusicApi/module/login_cellphone.js";
import m331 from "../node_modules/NeteaseCloudMusicApi/module/topic_sublist.js";
import m332 from "../node_modules/NeteaseCloudMusicApi/module/like.js";
import m333 from "../node_modules/NeteaseCloudMusicApi/module/song_lyrics_mark.js";
import m334 from "../node_modules/NeteaseCloudMusicApi/module/user_playlist_collect.js";
import m335 from "../node_modules/NeteaseCloudMusicApi/module/song_creators.js";
import m336 from "../node_modules/NeteaseCloudMusicApi/module/broadcast_category_region_get.js";
import m337 from "../node_modules/NeteaseCloudMusicApi/module/chart_song_detail.js";
import m338 from "../node_modules/NeteaseCloudMusicApi/module/artist_album.js";
import m339 from "../node_modules/NeteaseCloudMusicApi/module/listen_data_year_report.js";
import m340 from "../node_modules/NeteaseCloudMusicApi/module/rep_ugc_user_vip.js";
import m341 from "../node_modules/NeteaseCloudMusicApi/module/recommend_category_set.js";
import m342 from "../node_modules/NeteaseCloudMusicApi/module/artist_desc.js";
import m343 from "../node_modules/NeteaseCloudMusicApi/module/sati_tag_list.js";
import m344 from "../node_modules/NeteaseCloudMusicApi/module/avatar_upload.js";
import m345 from "../node_modules/NeteaseCloudMusicApi/module/vip_growthpoint_details.js";
import m346 from "../node_modules/NeteaseCloudMusicApi/module/playlist_order_update.js";
import m347 from "../node_modules/NeteaseCloudMusicApi/module/get_userids.js";
import m348 from "../node_modules/NeteaseCloudMusicApi/module/search_suggest_mobile.js";
import m349 from "../node_modules/NeteaseCloudMusicApi/module/user_social_status_edit.js";
import m350 from "../node_modules/NeteaseCloudMusicApi/module/radio_sport_get.js";
import m351 from "../node_modules/NeteaseCloudMusicApi/module/creator_authinfo_get.js";
import m352 from "../node_modules/NeteaseCloudMusicApi/module/broadcast_sub.js";
import m353 from "../node_modules/NeteaseCloudMusicApi/module/playlist_privacy.js";
import m354 from "../node_modules/NeteaseCloudMusicApi/module/album_list.js";
import m355 from "../node_modules/NeteaseCloudMusicApi/module/rebind.js";
import m356 from "../node_modules/NeteaseCloudMusicApi/module/verify_qrcodestatus.js";
import m357 from "../node_modules/NeteaseCloudMusicApi/module/comment_mv.js";
import m358 from "../node_modules/NeteaseCloudMusicApi/module/chart_detail.js";
import m359 from "../node_modules/NeteaseCloudMusicApi/module/fanscenter_trend_list.js";
import m360 from "../node_modules/NeteaseCloudMusicApi/module/user_binding.js";
import m361 from "../node_modules/NeteaseCloudMusicApi/module/dj_sub.js";
import m362 from "../node_modules/NeteaseCloudMusicApi/module/inner_version.js";
import m363 from "../node_modules/NeteaseCloudMusicApi/module/style_playlist.js";
import m364 from "../node_modules/NeteaseCloudMusicApi/module/song_like.js";
import m365 from "../node_modules/NeteaseCloudMusicApi/module/listentogether_play_command.js";
import m366 from "../node_modules/NeteaseCloudMusicApi/module/rep_ugc_exam_info_get.js";
import m367 from "../node_modules/NeteaseCloudMusicApi/module/playlist_update_playcount.js";
import m368 from "../node_modules/NeteaseCloudMusicApi/module/user_detail_new.js";
import m369 from "../node_modules/NeteaseCloudMusicApi/module/vip_growthpoint.js";
import m370 from "../node_modules/NeteaseCloudMusicApi/module/homepage_dragon_ball.js";
import m371 from "../node_modules/NeteaseCloudMusicApi/module/digitalAlbum_detail.js";
import m372 from "../node_modules/NeteaseCloudMusicApi/module/listen_data_total.js";
import m373 from "../node_modules/NeteaseCloudMusicApi/module/register_cellphone.js";
import m374 from "../node_modules/NeteaseCloudMusicApi/module/album_sublist.js";
import m375 from "../node_modules/NeteaseCloudMusicApi/module/dj_program.js";
import m376 from "../node_modules/NeteaseCloudMusicApi/module/comment_video.js";
import m377 from "../node_modules/NeteaseCloudMusicApi/module/user_social_status.js";
import m378 from "../node_modules/NeteaseCloudMusicApi/module/user_audio.js";
import m379 from "../node_modules/NeteaseCloudMusicApi/module/cloud_import.js";
import m380 from "../node_modules/NeteaseCloudMusicApi/module/yunbei_tasks_todo.js";
import m381 from "../node_modules/NeteaseCloudMusicApi/module/setting.js";
import m382 from "../node_modules/NeteaseCloudMusicApi/module/rep_ugc_activity_get.js";
import m383 from "../node_modules/NeteaseCloudMusicApi/module/comment_info_list.js";
import m384 from "../node_modules/NeteaseCloudMusicApi/module/top_mv.js";
import m385 from "../node_modules/NeteaseCloudMusicApi/module/fanscenter_basicinfo_gender_get.js";
import m386 from "../node_modules/NeteaseCloudMusicApi/module/login_status.js";
import m387 from "../node_modules/NeteaseCloudMusicApi/module/music_first_listen_info.js";
import m388 from "../node_modules/NeteaseCloudMusicApi/module/digitalAlbum_ordering.js";
import m389 from "../node_modules/NeteaseCloudMusicApi/module/vip_info.js";
import m390 from "../node_modules/NeteaseCloudMusicApi/module/dj_toplist_pay.js";
import m391 from "../node_modules/NeteaseCloudMusicApi/module/style_song.js";
import m392 from "../node_modules/NeteaseCloudMusicApi/module/vip_sign_info.js";
import m393 from "../node_modules/NeteaseCloudMusicApi/module/vip_sign_detail.js";
import m394 from "../node_modules/NeteaseCloudMusicApi/module/vip_sign.js";
import m395 from "../node_modules/NeteaseCloudMusicApi/module/playlist_desc_update.js";
import m396 from "../node_modules/NeteaseCloudMusicApi/module/playlist_mylike.js";
import m397 from "../node_modules/NeteaseCloudMusicApi/module/album_newest.js";
import m398 from "../node_modules/NeteaseCloudMusicApi/module/video_timeline_all.js";
import m399 from "../node_modules/NeteaseCloudMusicApi/module/listentogether_heatbeat.js";
import m400 from "../node_modules/NeteaseCloudMusicApi/module/msg_recentcontact.js";
import m401 from "../node_modules/NeteaseCloudMusicApi/module/fanscenter_basicinfo_age_get.js";
import m402 from "../node_modules/NeteaseCloudMusicApi/module/cloud_upload_token.js";
import m403 from "../node_modules/NeteaseCloudMusicApi/module/mv_first.js";
import m404 from "../node_modules/NeteaseCloudMusicApi/module/user_follow_mixed.js";
import m405 from "../node_modules/NeteaseCloudMusicApi/module/playlist_video_recent.js";
import m406 from "../node_modules/NeteaseCloudMusicApi/module/search_multimatch.js";
import m407 from "../node_modules/NeteaseCloudMusicApi/module/rep_ugc_exam_start.js";
import m408 from "../node_modules/NeteaseCloudMusicApi/module/dj_today_perfered.js";
import m409 from "../node_modules/NeteaseCloudMusicApi/module/playlist_detail.js";
import m410 from "../node_modules/NeteaseCloudMusicApi/module/recommend_category_songs.js";
import m411 from "../node_modules/NeteaseCloudMusicApi/module/playlist_track_all.js";
import m412 from "../node_modules/NeteaseCloudMusicApi/module/event_search.js";
import m413 from "../node_modules/NeteaseCloudMusicApi/module/record_recent_album.js";
import m414 from "../node_modules/NeteaseCloudMusicApi/module/song_downlist.js";
import m415 from "../node_modules/NeteaseCloudMusicApi/module/toplist_detail_v2.js";
import m416 from "../node_modules/NeteaseCloudMusicApi/module/hug_comment.js";
import m417 from "../node_modules/NeteaseCloudMusicApi/module/style_album.js";
import m418 from "../node_modules/NeteaseCloudMusicApi/module/batch.js";
import m419 from "../node_modules/NeteaseCloudMusicApi/module/personalized_privatecontent_list.js";
import m420 from "../node_modules/NeteaseCloudMusicApi/module/user_account.js";
import m421 from "../node_modules/NeteaseCloudMusicApi/module/song_url.js";
import m422 from "../node_modules/NeteaseCloudMusicApi/module/ugc_user_devote.js";
import m423 from "../node_modules/NeteaseCloudMusicApi/module/top_list.js";
import m424 from "../node_modules/NeteaseCloudMusicApi/module/record_recent_voice.js";
import m425 from "../node_modules/NeteaseCloudMusicApi/module/personalized_mv.js";
import m426 from "../node_modules/NeteaseCloudMusicApi/module/msg_notices.js";
import m427 from "../node_modules/NeteaseCloudMusicApi/module/musician_cloudbean_obtain.js";
import m428 from "../node_modules/NeteaseCloudMusicApi/module/mlog_to_video.js";
import m429 from "../node_modules/NeteaseCloudMusicApi/module/login_qr_create.js";
import m430 from "../node_modules/NeteaseCloudMusicApi/module/sati_resource_sub.js";
import m431 from "../node_modules/NeteaseCloudMusicApi/module/user_social_status_rcmd.js";
import m432 from "../node_modules/NeteaseCloudMusicApi/module/dj_program_toplist.js";
import m433 from "../node_modules/NeteaseCloudMusicApi/module/listentogether_sync_list_command.js";
import m434 from "../node_modules/NeteaseCloudMusicApi/module/listen_data_song_play_rank.js";
import m435 from "../node_modules/NeteaseCloudMusicApi/module/comment_playlist.js";
import m436 from "../node_modules/NeteaseCloudMusicApi/module/send_playlist.js";
import m437 from "../node_modules/NeteaseCloudMusicApi/module/album_privilege.js";
import m438 from "../node_modules/NeteaseCloudMusicApi/module/record_recent_playlist.js";

export const ncmModuleDefs = [
  { identifier: "simi_playlist", route: "/simi/playlist", module: m0 },
  { identifier: "voicelist_list_search", route: "/voicelist/list/search", module: m1 },
  { identifier: "playlist_cover_update", route: "/playlist/cover/update", module: m2 },
  { identifier: "topic_detail_event_hot", route: "/topic/detail/event/hot", module: m3 },
  { identifier: "listen_data_report", route: "/listen/data/report", module: m4 },
  { identifier: "user_event", route: "/user/event", module: m5 },
  { identifier: "record_recent_song", route: "/record/recent/song", module: m6 },
  { identifier: "search_lyric", route: "/search/lyric", module: m7 },
  { identifier: "artist_sublist", route: "/artist/sublist", module: m8 },
  { identifier: "related_playlist", route: "/related/playlist", module: m9 },
  { identifier: "msg_forwards", route: "/msg/forwards", module: m10 },
  { identifier: "personalized", route: "/personalized", module: m11 },
  { identifier: "msg_private_history", route: "/msg/private/history", module: m12 },
  { identifier: "thinktank_audit_resource_detail", route: "/thinktank/audit/resource/detail", module: m13 },
  { identifier: "sati_resource_list", route: "/sati/resource/list", module: m14 },
  { identifier: "yunbei_receipt", route: "/yunbei/receipt", module: m15 },
  { identifier: "artist_sub", route: "/artist/sub", module: m16 },
  { identifier: "login_refresh", route: "/login/refresh", module: m17 },
  { identifier: "vip_sign_history", route: "/vip/sign/history", module: m18 },
  { identifier: "lbs_city_code", route: "/lbs/city/code", module: m19 },
  { identifier: "artist_fans", route: "/artist/fans", module: m20 },
  { identifier: "song_url_v1", route: "/song/url/v1", module: m21 },
  { identifier: "comment_dj", route: "/comment/dj", module: m22 },
  { identifier: "dj_toplist_hours", route: "/dj/toplist/hours", module: m23 },
  { identifier: "voice_upload", route: "/voice/upload", module: m24 },
  { identifier: "user_mutualfollow_get", route: "/user/mutualfollow/get", module: m25 },
  { identifier: "user_update", route: "/user/update", module: m26 },
  { identifier: "hot_topic", route: "/hot/topic", module: m27 },
  { identifier: "aidj_content_rcmd", route: "/aidj/content/rcmd", module: m28 },
  { identifier: "check_music", route: "/check/music", module: m29 },
  { identifier: "broadcast_channel_list", route: "/broadcast/channel/list", module: m30 },
  { identifier: "vip_tasks_v1", route: "/vip/tasks/v1", module: m31 },
  { identifier: "playlist_category_list", route: "/playlist/category/list", module: m32 },
  { identifier: "playlist_track_delete", route: "/playlist/track/delete", module: m33 },
  { identifier: "yunbei_rcmd_song", route: "/yunbei/rcmd/song", module: m34 },
  { identifier: "personalized_newsong", route: "/personalized/newsong", module: m35 },
  { identifier: "sati_timescene_resources_get", route: "/sati/timescene/resources/get", module: m36 },
  { identifier: "artist_new_mv", route: "/artist/new/mv", module: m37 },
  { identifier: "personal_fm", route: "/personal_fm", module: m38 },
  { identifier: "search_hot", route: "/search/hot", module: m39 },
  { identifier: "event_forward", route: "/event/forward", module: m40 },
  { identifier: "search", route: "/search", module: m41 },
  { identifier: "fans_group_detail", route: "/fans/group/detail", module: m42 },
  { identifier: "voicelist_search", route: "/voicelist/search", module: m43 },
  { identifier: "register_anonimous", route: "/register/anonimous", module: m44 },
  { identifier: "user_cloud", route: "/user/cloud", module: m45 },
  { identifier: "yunbei_task_finish", route: "/yunbei/task/finish", module: m46 },
  { identifier: "user_replacephone", route: "/user/replacephone", module: m47 },
  { identifier: "dj_difm_channel_unsubscribe", route: "/dj/difm/channel/unsubscribe", module: m48 },
  { identifier: "comment_hot", route: "/comment/hot", module: m49 },
  { identifier: "voice_delete", route: "/voice/delete", module: m50 },
  { identifier: "dj_difm_playing_tracks_list", route: "/dj/difm/playing/tracks/list", module: m51 },
  { identifier: "dj_radio_hot", route: "/dj/radio/hot", module: m52 },
  { identifier: "style_list", route: "/style/list", module: m53 },
  { identifier: "album", route: "/album", module: m54 },
  { identifier: "user_social_status_support", route: "/user/social/status/support", module: m55 },
  { identifier: "comment_event", route: "/comment/event", module: m56 },
  { identifier: "dj_difm_all_style_channel", route: "/dj/difm/all/style/channel", module: m57 },
  { identifier: "digitalAlbum_sales", route: "/digitalAlbum/sales", module: m58 },
  { identifier: "video_timeline_recommend", route: "/video/timeline/recommend", module: m59 },
  { identifier: "song_detail", route: "/song/detail", module: m60 },
  { identifier: "calendar", route: "/calendar", module: m61 },
  { identifier: "nickname_check", route: "/nickname/check", module: m62 },
  { identifier: "dj_banner", route: "/dj/banner", module: m63 },
  { identifier: "fm_trash", route: "/fm_trash", module: m64 },
  { identifier: "artist_top_song", route: "/artist/top/song", module: m65 },
  { identifier: "api", route: "/api", module: m66 },
  { identifier: "simi_mv", route: "/simi/mv", module: m67 },
  { identifier: "search_match", route: "/search/match", module: m68 },
  { identifier: "album_detail_dynamic", route: "/album/detail/dynamic", module: m69 },
  { identifier: "starpick_comments_summary", route: "/starpick/comments/summary", module: m70 },
  { identifier: "fans_group_user_groups", route: "/fans/group/user/groups", module: m71 },
  { identifier: "yunbei", route: "/yunbei", module: m72 },
  { identifier: "artist_new_song", route: "/artist/new/song", module: m73 },
  { identifier: "song_singledownlist", route: "/song/singledownlist", module: m74 },
  { identifier: "user_followeds", route: "/user/followeds", module: m75 },
  { identifier: "send_text", route: "/send/text", module: m76 },
  { identifier: "musician_vip_tasks", route: "/musician/vip/tasks", module: m77 },
  { identifier: "comment_hotwall_square_info", route: "/comment/hotwall/square/info", module: m78 },
  { identifier: "history_recommend_songs", route: "/history/recommend/songs", module: m79 },
  { identifier: "yunbei_today", route: "/yunbei/today", module: m80 },
  { identifier: "listen_data_realtime_report", route: "/listen/data/realtime/report", module: m81 },
  { identifier: "comment_hug_list", route: "/comment/hug/list", module: m82 },
  { identifier: "artist_songs", route: "/artist/songs", module: m83 },
  { identifier: "playlist_name_update", route: "/playlist/name/update", module: m84 },
  { identifier: "threshold_detail_get", route: "/threshold/detail/get", module: m85 },
  { identifier: "rep_ugc_exam_submit", route: "/rep/ugc/exam/submit", module: m86 },
  { identifier: "song_download_url", route: "/song/download/url", module: m87 },
  { identifier: "dj_difm_channel_subscribe", route: "/dj/difm/channel/subscribe", module: m88 },
  { identifier: "top_song", route: "/top/song", module: m89 },
  { identifier: "search_suggest", route: "/search/suggest", module: m90 },
  { identifier: "msg_comments", route: "/msg/comments", module: m91 },
  { identifier: "dj_sublist", route: "/dj/sublist", module: m92 },
  { identifier: "listentogether_sync_playlist_get", route: "/listentogether/sync/playlist/get", module: m93 },
  { identifier: "device_kickoff", route: "/device/kickoff", module: m94 },
  { identifier: "voicelist_detail", route: "/voicelist/detail", module: m95 },
  { identifier: "song_dynamic_cover", route: "/song/dynamic/cover", module: m96 },
  { identifier: "album_list_style", route: "/album/list/style", module: m97 },
  { identifier: "musician_tasks_new", route: "/musician/tasks/new", module: m98 },
  { identifier: "voicelist_trans", route: "/voicelist/trans", module: m99 },
  { identifier: "yunbei_rcmd_song_history", route: "/yunbei/rcmd/song/history", module: m100 },
  { identifier: "listentogether_accept", route: "/listentogether/accept", module: m101 },
  { identifier: "resource_like", route: "/resource/like", module: m102 },
  { identifier: "playlist_detail_rcmd_get", route: "/playlist/detail/rcmd/get", module: m103 },
  { identifier: "top_playlist_highquality", route: "/top/playlist/highquality", module: m104 },
  { identifier: "ugc_mv_get", route: "/ugc/mv/get", module: m105 },
  { identifier: "ugc_artist_search", route: "/ugc/artist/search", module: m106 },
  { identifier: "user_cloud_del", route: "/user/cloud/del", module: m107 },
  { identifier: "song_red_count", route: "/song/red/count", module: m108 },
  { identifier: "recommend_songs_v1", route: "/recommend/songs/v1", module: m109 },
  { identifier: "song_lyrics_mark_add", route: "/song/lyrics/mark/add", module: m110 },
  { identifier: "comment_new", route: "/comment/new", module: m111 },
  { identifier: "mlog_url", route: "/mlog/url", module: m112 },
  { identifier: "user_dj", route: "/user/dj", module: m113 },
  { identifier: "listentogether_room_create", route: "/listentogether/room/create", module: m114 },
  { identifier: "device_list", route: "/device/list", module: m115 },
  { identifier: "dj_recommend", route: "/dj/recommend", module: m116 },
  { identifier: "fans_group_feed_recommend", route: "/fans/group/feed/recommend", module: m117 },
  { identifier: "captcha_verify", route: "/captcha/verify", module: m118 },
  { identifier: "video_detail_info", route: "/video/detail/info", module: m119 },
  { identifier: "likelist", route: "/likelist", module: m120 },
  { identifier: "sign_happy_info", route: "/sign/happy/info", module: m121 },
  { identifier: "banner", route: "/banner", module: m122 },
  { identifier: "playlist_update", route: "/playlist/update", module: m123 },
  { identifier: "audio_match", route: "/audio/match", module: m124 },
  { identifier: "ugc_album_get", route: "/ugc/album/get", module: m125 },
  { identifier: "listentogether_status", route: "/listentogether/status", module: m126 },
  { identifier: "playlist_delete", route: "/playlist/delete", module: m127 },
  { identifier: "artist_detail_dynamic", route: "/artist/detail/dynamic", module: m128 },
  { identifier: "verify_getQr", route: "/verify/getQr", module: m129 },
  { identifier: "artists", route: "/artists", module: m130 },
  { identifier: "simi_song", route: "/simi/song", module: m131 },
  { identifier: "dj_category_recommend", route: "/dj/category/recommend", module: m132 },
  { identifier: "recommend_resource", route: "/recommend/resource", module: m133 },
  { identifier: "login_qr_check", route: "/login/qr/check", module: m134 },
  { identifier: "rep_ugc_user_collect-vip", route: "/rep/ugc/user/collect-vip", module: m135 },
  { identifier: "homepage_block_page", route: "/homepage/block/page", module: m136 },
  { identifier: "dj_recommend_type", route: "/dj/recommend/type", module: m137 },
  { identifier: "top_artists", route: "/top/artists", module: m138 },
  { identifier: "comment_floor", route: "/comment/floor", module: m139 },
  { identifier: "song_chorus", route: "/song/chorus", module: m140 },
  { identifier: "countries_code_list", route: "/countries/code/list", module: m141 },
  { identifier: "comment_report", route: "/comment/report", module: m142 },
  { identifier: "topic_detail", route: "/topic/detail", module: m143 },
  { identifier: "dj_personalize_recommend", route: "/dj/personalize/recommend", module: m144 },
  { identifier: "artist_new_song_playall", route: "/artist/new/song/playall", module: m145 },
  { identifier: "mlog_music_rcmd", route: "/mlog/music/rcmd", module: m146 },
  { identifier: "artist_follow_count", route: "/artist/follow/count", module: m147 },
  { identifier: "playlist_detail_dynamic", route: "/playlist/detail/dynamic", module: m148 },
  { identifier: "user_cloud_detail", route: "/user/cloud/detail", module: m149 },
  { identifier: "song_copyright_rcmd", route: "/song/copyright/rcmd", module: m150 },
  { identifier: "song_lyrics_mark_user_page", route: "/song/lyrics/mark/user/page", module: m151 },
  { identifier: "sati_resource_list_more", route: "/sati/resource/list/more", module: m152 },
  { identifier: "send_album", route: "/send/album", module: m153 },
  { identifier: "playlist_hot", route: "/playlist/hot", module: m154 },
  { identifier: "mv_detail", route: "/mv/detail", module: m155 },
  { identifier: "comment_default_text", route: "/comment/default/text", module: m156 },
  { identifier: "event_privacy", route: "/event/privacy", module: m157 },
  { identifier: "captcha_safe_sent", route: "/captcha/safe/sent", module: m158 },
  { identifier: "digitalAlbum_purchased", route: "/digitalAlbum/purchased", module: m159 },
  { identifier: "dj_detail", route: "/dj/detail", module: m160 },
  { identifier: "album_sub", route: "/album/sub", module: m161 },
  { identifier: "ugc_song_get", route: "/ugc/song/get", module: m162 },
  { identifier: "scrobble", route: "/scrobble", module: m163 },
  { identifier: "song_simi_get", route: "/song/simi/get", module: m164 },
  { identifier: "vip_timemachine", route: "/vip/timemachine", module: m165 },
  { identifier: "daily_signin", route: "/daily_signin", module: m166 },
  { identifier: "song_wiki_summary", route: "/song/wiki/summary", module: m167 },
  { identifier: "personalized_djprogram", route: "/personalized/djprogram", module: m168 },
  { identifier: "playlist_tags_update", route: "/playlist/tags/update", module: m169 },
  { identifier: "artist_detail", route: "/artist/detail", module: m170 },
  { identifier: "dj_toplist_popular", route: "/dj/toplist/popular", module: m171 },
  { identifier: "dj_subscriber", route: "/dj/subscriber", module: m172 },
  { identifier: "user_follows", route: "/user/follows", module: m173 },
  { identifier: "cellphone_existence_check", route: "/cellphone/existence/check", module: m174 },
  { identifier: "user_subcount", route: "/user/subcount", module: m175 },
  { identifier: "login", route: "/login", module: m176 },
  { identifier: "dj_toplist_newcomer", route: "/dj/toplist/newcomer", module: m177 },
  { identifier: "mv_sublist", route: "/mv/sublist", module: m178 },
  { identifier: "playmode_intelligence_list", route: "/playmode/intelligence/list", module: m179 },
  { identifier: "recommend_songs", route: "/recommend/songs", module: m180 },
  { identifier: "recommend_songs_dislike", route: "/recommend/songs/dislike", module: m181 },
  { identifier: "captcha_sent", route: "/captcha/sent", module: m182 },
  { identifier: "song_music_detail", route: "/song/music/detail", module: m183 },
  { identifier: "personal_fm_mode", route: "/personal/fm/mode", module: m184 },
  { identifier: "simi_artist", route: "/simi/artist", module: m185 },
  { identifier: "fanscenter_basicinfo_province_get", route: "/fanscenter/basicinfo/province/get", module: m186 },
  { identifier: "mv_detail_info", route: "/mv/detail/info", module: m187 },
  { identifier: "toplist", route: "/toplist", module: m188 },
  { identifier: "yunbei_sign", route: "/yunbei/sign", module: m189 },
  { identifier: "history_recommend_songs_detail", route: "/history/recommend/songs/detail", module: m190 },
  { identifier: "artist_new_song_mv_list_v2", route: "/artist/new/song/mv/list/v2", module: m191 },
  { identifier: "album_new", route: "/album/new", module: m192 },
  { identifier: "rep_ugc_exam_question_single_get", route: "/rep/ugc/exam/question/single/get", module: m193 },
  { identifier: "send_song", route: "/send/song", module: m194 },
  { identifier: "related_allvideo", route: "/related/allvideo", module: m195 },
  { identifier: "video_group_list", route: "/video/group/list", module: m196 },
  { identifier: "vip_tasks", route: "/vip/tasks", module: m197 },
  { identifier: "rep_ugc_user_sign", route: "/rep/ugc/user/sign", module: m198 },
  { identifier: "yunbei_info", route: "/yunbei/info", module: m199 },
  { identifier: "artist_list", route: "/artist/list", module: m200 },
  { identifier: "song_lyrics_mark_del", route: "/song/lyrics/mark/del", module: m201 },
  { identifier: "playlist_create", route: "/playlist/create", module: m202 },
  { identifier: "relay_play_state_submit", route: "/relay/play/state/submit", module: m203 },
  { identifier: "playlist_import_name_task_create", route: "/playlist/import/name/task/create", module: m204 },
  { identifier: "playlist_tracks", route: "/playlist/tracks", module: m205 },
  { identifier: "djRadio_top", route: "/djRadio/top", module: m206 },
  { identifier: "weblog", route: "/weblog", module: m207 },
  { identifier: "user_medal", route: "/user/medal", module: m208 },
  { identifier: "song_like_check", route: "/song/like/check", module: m209 },
  { identifier: "playlist_highquality_tags", route: "/playlist/highquality/tags", module: m210 },
  { identifier: "summary_annual", route: "/summary/annual", module: m211 },
  { identifier: "musician_data_overview", route: "/musician/data/overview", module: m212 },
  { identifier: "vip_growthpoint_get", route: "/vip/growthpoint/get", module: m213 },
  { identifier: "lyric", route: "/lyric", module: m214 },
  { identifier: "mv_all", route: "/mv/all", module: m215 },
  { identifier: "sheet_preview", route: "/sheet/preview", module: m216 },
  { identifier: "user_playlist_create", route: "/user/playlist/create", module: m217 },
  { identifier: "comment", route: "/comment", module: m218 },
  { identifier: "dj_catelist", route: "/dj/catelist", module: m219 },
  { identifier: "style_preference", route: "/style/preference", module: m220 },
  { identifier: "yunbei_tasks", route: "/yunbei/tasks", module: m221 },
  { identifier: "album_detail", route: "/album/detail", module: m222 },
  { identifier: "rep_ugc_activity_collect", route: "/rep/ugc/activity/collect", module: m223 },
  { identifier: "album_songsaleboard", route: "/album/songsaleboard", module: m224 },
  { identifier: "listentogether_room_check", route: "/listentogether/room/check", module: m225 },
  { identifier: "sati_resource_sub_list", route: "/sati/resource/sub/list", module: m226 },
  { identifier: "dj_category_excludehot", route: "/dj/category/excludehot", module: m227 },
  { identifier: "musician_play_trend", route: "/musician/play/trend", module: m228 },
  { identifier: "song_wiki_info", route: "/song/wiki/info", module: m229 },
  { identifier: "voice_detail", route: "/voice/detail", module: m230 },
  { identifier: "search_default", route: "/search/default", module: m231 },
  { identifier: "fanscenter_overview_get", route: "/fanscenter/overview/get", module: m232 },
  { identifier: "fans_group_user_group_detail", route: "/fans/group/user/group/detail", module: m233 },
  { identifier: "playlist_subscribers", route: "/playlist/subscribers", module: m234 },
  { identifier: "login_qr_key", route: "/login/qr/key", module: m235 },
  { identifier: "user_comment_history", route: "/user/comment/history", module: m236 },
  { identifier: "share_resource", route: "/share/resource", module: m237 },
  { identifier: "rep_ugc_exam_result_get", route: "/rep/ugc/exam/result/get", module: m238 },
  { identifier: "artist_mv", route: "/artist/mv", module: m239 },
  { identifier: "vip_info_v2", route: "/vip/info/v2", module: m240 },
  { identifier: "toplist_detail", route: "/toplist/detail", module: m241 },
  { identifier: "mv_url", route: "/mv/url", module: m242 },
  { identifier: "program_recommend", route: "/program/recommend", module: m243 },
  { identifier: "cloud_match", route: "/cloud/match", module: m244 },
  { identifier: "video_url", route: "/video/url", module: m245 },
  { identifier: "dj_paygift", route: "/dj/paygift", module: m246 },
  { identifier: "search_song_list_page", route: "/search/song/list/page", module: m247 },
  { identifier: "listentogether_end", route: "/listentogether/end", module: m248 },
  { identifier: "broadcast_channel_collect_list", route: "/broadcast/channel/collect/list", module: m249 },
  { identifier: "follow", route: "/follow", module: m250 },
  { identifier: "dj_difm_subscribe_channels_get", route: "/dj/difm/subscribe/channels/get", module: m251 },
  { identifier: "recent_listen_list", route: "/recent/listen/list", module: m252 },
  { identifier: "pl_count", route: "/pl/count", module: m253 },
  { identifier: "playlist_catlist", route: "/playlist/catlist", module: m254 },
  { identifier: "cloud_lyric_get", route: "/cloud/lyric/get", module: m255 },
  { identifier: "record_recent_video", route: "/record/recent/video", module: m256 },
  { identifier: "msg_private", route: "/msg/private", module: m257 },
  { identifier: "mv_exclusive_rcmd", route: "/mv/exclusive/rcmd", module: m258 },
  { identifier: "musician_tasks", route: "/musician/tasks", module: m259 },
  { identifier: "user_event_all", route: "/user/event/all", module: m260 },
  { identifier: "style_artist", route: "/style/artist", module: m261 },
  { identifier: "record_recent_dj", route: "/record/recent/dj", module: m262 },
  { identifier: "video_detail", route: "/video/detail", module: m263 },
  { identifier: "search_hot_detail", route: "/search/hot/detail", module: m264 },
  { identifier: "song_url_v1_302", route: "/song/url/v1/302", module: m265 },
  { identifier: "cloud", route: "/cloud", module: m266 },
  { identifier: "comment_like", route: "/comment/like", module: m267 },
  { identifier: "banner_v3", route: "/banner/v3", module: m268 },
  { identifier: "video_category_list", route: "/video/category/list", module: m269 },
  { identifier: "song_monthdownlist", route: "/song/monthdownlist", module: m270 },
  { identifier: "listen_data_today_song", route: "/listen/data/today/song", module: m271 },
  { identifier: "dislike_list", route: "/dislike/list", module: m272 },
  { identifier: "dj_program_toplist_hours", route: "/dj/program/toplist/hours", module: m273 },
  { identifier: "top_playlist", route: "/top/playlist", module: m274 },
  { identifier: "song_purchased", route: "/song/purchased", module: m275 },
  { identifier: "cloudsearch", route: "/cloudsearch", module: m276 },
  { identifier: "ugc_detail", route: "/ugc/detail", module: m277 },
  { identifier: "event_del", route: "/event/del", module: m278 },
  { identifier: "song_download_url_v1", route: "/song/download/url/v1", module: m279 },
  { identifier: "mlog_mycollect", route: "/mlog/mycollect", module: m280 },
  { identifier: "user_bindingcellphone", route: "/user/bindingcellphone", module: m281 },
  { identifier: "mv_sub", route: "/mv/sub", module: m282 },
  { identifier: "dj_category_list", route: "/dj/category/list", module: m283 },
  { identifier: "playlist_import_task_status", route: "/playlist/import/task/status", module: m284 },
  { identifier: "dj_hot", route: "/dj/hot", module: m285 },
  { identifier: "artist_video", route: "/artist/video", module: m286 },
  { identifier: "voice_lyric", route: "/voice/lyric", module: m287 },
  { identifier: "user_record", route: "/user/record", module: m288 },
  { identifier: "video_sub", route: "/video/sub", module: m289 },
  { identifier: "video_group", route: "/video/group", module: m290 },
  { identifier: "thinktank_audit_resource_update", route: "/thinktank/audit/resource/update", module: m291 },
  { identifier: "voicelist_list", route: "/voicelist/list", module: m292 },
  { identifier: "toplist_artist", route: "/toplist/artist", module: m293 },
  { identifier: "playlist_subscribe", route: "/playlist/subscribe", module: m294 },
  { identifier: "activate_init_profile", route: "/activate/init/profile", module: m295 },
  { identifier: "yunbei_expense", route: "/yunbei/expense", module: m296 },
  { identifier: "search_suggest_pc", route: "/search/suggest/pc", module: m297 },
  { identifier: "captcha_sent_v1", route: "/captcha/sent/v1", module: m298 },
  { identifier: "song_order_update", route: "/song/order/update", module: m299 },
  { identifier: "simi_user", route: "/simi/user", module: m300 },
  { identifier: "user_detail", route: "/user/detail", module: m301 },
  { identifier: "ugc_artist_get", route: "/ugc/artist/get", module: m302 },
  { identifier: "sheet_list", route: "/sheet/list", module: m303 },
  { identifier: "logout", route: "/logout", module: m304 },
  { identifier: "rep_ugc_user_get", route: "/rep/ugc/user/get", module: m305 },
  { identifier: "recommend_category_configs", route: "/recommend/category/configs", module: m306 },
  { identifier: "top_album", route: "/top/album", module: m307 },
  { identifier: "eapi_decrypt", route: "/eapi/decrypt", module: m308 },
  { identifier: "deviceinfo_center_upload", route: "/deviceinfo/center/upload", module: m309 },
  { identifier: "playlist_track_add", route: "/playlist/track/add", module: m310 },
  { identifier: "style_detail", route: "/style/detail", module: m311 },
  { identifier: "lyric_new", route: "/lyric/new", module: m312 },
  { identifier: "playmode_song_vector", route: "/playmode/song/vector", module: m313 },
  { identifier: "voicelist_my_created", route: "/voicelist/my/created", module: m314 },
  { identifier: "user_playlist", route: "/user/playlist", module: m315 },
  { identifier: "dj_toplist", route: "/dj/toplist", module: m316 },
  { identifier: "cloud_upload_complete", route: "/cloud/upload/complete", module: m317 },
  { identifier: "musician_cloudbean", route: "/musician/cloudbean", module: m318 },
  { identifier: "comment_album", route: "/comment/album", module: m319 },
  { identifier: "vip_growthpoint_getall", route: "/vip/growthpoint/getall", module: m320 },
  { identifier: "user_level", route: "/user/level", module: m321 },
  { identifier: "broadcast_channel_currentinfo", route: "/broadcast/channel/currentinfo", module: m322 },
  { identifier: "signin_progress", route: "/signin/progress", module: m323 },
  { identifier: "event", route: "/event", module: m324 },
  { identifier: "song_cloud_download", route: "/song/cloud/download", module: m325 },
  { identifier: "musician_sign", route: "/musician/sign", module: m326 },
  { identifier: "personalized_privatecontent", route: "/personalized/privatecontent", module: m327 },
  { identifier: "comment_music", route: "/comment/music", module: m328 },
  { identifier: "dj_program_detail", route: "/dj/program/detail", module: m329 },
  { identifier: "login_cellphone", route: "/login/cellphone", module: m330 },
  { identifier: "topic_sublist", route: "/topic/sublist", module: m331 },
  { identifier: "like", route: "/like", module: m332 },
  { identifier: "song_lyrics_mark", route: "/song/lyrics/mark", module: m333 },
  { identifier: "user_playlist_collect", route: "/user/playlist/collect", module: m334 },
  { identifier: "song_creators", route: "/song/creators", module: m335 },
  { identifier: "broadcast_category_region_get", route: "/broadcast/category/region/get", module: m336 },
  { identifier: "chart_song_detail", route: "/chart/song/detail", module: m337 },
  { identifier: "artist_album", route: "/artist/album", module: m338 },
  { identifier: "listen_data_year_report", route: "/listen/data/year/report", module: m339 },
  { identifier: "rep_ugc_user_vip", route: "/rep/ugc/user/vip", module: m340 },
  { identifier: "recommend_category_set", route: "/recommend/category/set", module: m341 },
  { identifier: "artist_desc", route: "/artist/desc", module: m342 },
  { identifier: "sati_tag_list", route: "/sati/tag/list", module: m343 },
  { identifier: "avatar_upload", route: "/avatar/upload", module: m344 },
  { identifier: "vip_growthpoint_details", route: "/vip/growthpoint/details", module: m345 },
  { identifier: "playlist_order_update", route: "/playlist/order/update", module: m346 },
  { identifier: "get_userids", route: "/get/userids", module: m347 },
  { identifier: "search_suggest_mobile", route: "/search/suggest/mobile", module: m348 },
  { identifier: "user_social_status_edit", route: "/user/social/status/edit", module: m349 },
  { identifier: "radio_sport_get", route: "/radio/sport/get", module: m350 },
  { identifier: "creator_authinfo_get", route: "/creator/authinfo/get", module: m351 },
  { identifier: "broadcast_sub", route: "/broadcast/sub", module: m352 },
  { identifier: "playlist_privacy", route: "/playlist/privacy", module: m353 },
  { identifier: "album_list", route: "/album/list", module: m354 },
  { identifier: "rebind", route: "/rebind", module: m355 },
  { identifier: "verify_qrcodestatus", route: "/verify/qrcodestatus", module: m356 },
  { identifier: "comment_mv", route: "/comment/mv", module: m357 },
  { identifier: "chart_detail", route: "/chart/detail", module: m358 },
  { identifier: "fanscenter_trend_list", route: "/fanscenter/trend/list", module: m359 },
  { identifier: "user_binding", route: "/user/binding", module: m360 },
  { identifier: "dj_sub", route: "/dj/sub", module: m361 },
  { identifier: "inner_version", route: "/inner/version", module: m362 },
  { identifier: "style_playlist", route: "/style/playlist", module: m363 },
  { identifier: "song_like", route: "/song/like", module: m364 },
  { identifier: "listentogether_play_command", route: "/listentogether/play/command", module: m365 },
  { identifier: "rep_ugc_exam_info_get", route: "/rep/ugc/exam/info/get", module: m366 },
  { identifier: "playlist_update_playcount", route: "/playlist/update/playcount", module: m367 },
  { identifier: "user_detail_new", route: "/user/detail/new", module: m368 },
  { identifier: "vip_growthpoint", route: "/vip/growthpoint", module: m369 },
  { identifier: "homepage_dragon_ball", route: "/homepage/dragon/ball", module: m370 },
  { identifier: "digitalAlbum_detail", route: "/digitalAlbum/detail", module: m371 },
  { identifier: "listen_data_total", route: "/listen/data/total", module: m372 },
  { identifier: "register_cellphone", route: "/register/cellphone", module: m373 },
  { identifier: "album_sublist", route: "/album/sublist", module: m374 },
  { identifier: "dj_program", route: "/dj/program", module: m375 },
  { identifier: "comment_video", route: "/comment/video", module: m376 },
  { identifier: "user_social_status", route: "/user/social/status", module: m377 },
  { identifier: "user_audio", route: "/user/audio", module: m378 },
  { identifier: "cloud_import", route: "/cloud/import", module: m379 },
  { identifier: "yunbei_tasks_todo", route: "/yunbei/tasks/todo", module: m380 },
  { identifier: "setting", route: "/setting", module: m381 },
  { identifier: "rep_ugc_activity_get", route: "/rep/ugc/activity/get", module: m382 },
  { identifier: "comment_info_list", route: "/comment/info/list", module: m383 },
  { identifier: "top_mv", route: "/top/mv", module: m384 },
  { identifier: "fanscenter_basicinfo_gender_get", route: "/fanscenter/basicinfo/gender/get", module: m385 },
  { identifier: "login_status", route: "/login/status", module: m386 },
  { identifier: "music_first_listen_info", route: "/music/first/listen/info", module: m387 },
  { identifier: "digitalAlbum_ordering", route: "/digitalAlbum/ordering", module: m388 },
  { identifier: "vip_info", route: "/vip/info", module: m389 },
  { identifier: "dj_toplist_pay", route: "/dj/toplist/pay", module: m390 },
  { identifier: "style_song", route: "/style/song", module: m391 },
  { identifier: "vip_sign_info", route: "/vip/sign/info", module: m392 },
  { identifier: "vip_sign_detail", route: "/vip/sign/detail", module: m393 },
  { identifier: "vip_sign", route: "/vip/sign", module: m394 },
  { identifier: "playlist_desc_update", route: "/playlist/desc/update", module: m395 },
  { identifier: "playlist_mylike", route: "/playlist/mylike", module: m396 },
  { identifier: "album_newest", route: "/album/newest", module: m397 },
  { identifier: "video_timeline_all", route: "/video/timeline/all", module: m398 },
  { identifier: "listentogether_heatbeat", route: "/listentogether/heatbeat", module: m399 },
  { identifier: "msg_recentcontact", route: "/msg/recentcontact", module: m400 },
  { identifier: "fanscenter_basicinfo_age_get", route: "/fanscenter/basicinfo/age/get", module: m401 },
  { identifier: "cloud_upload_token", route: "/cloud/upload/token", module: m402 },
  { identifier: "mv_first", route: "/mv/first", module: m403 },
  { identifier: "user_follow_mixed", route: "/user/follow/mixed", module: m404 },
  { identifier: "playlist_video_recent", route: "/playlist/video/recent", module: m405 },
  { identifier: "search_multimatch", route: "/search/multimatch", module: m406 },
  { identifier: "rep_ugc_exam_start", route: "/rep/ugc/exam/start", module: m407 },
  { identifier: "dj_today_perfered", route: "/dj/today/perfered", module: m408 },
  { identifier: "playlist_detail", route: "/playlist/detail", module: m409 },
  { identifier: "recommend_category_songs", route: "/recommend/category/songs", module: m410 },
  { identifier: "playlist_track_all", route: "/playlist/track/all", module: m411 },
  { identifier: "event_search", route: "/event/search", module: m412 },
  { identifier: "record_recent_album", route: "/record/recent/album", module: m413 },
  { identifier: "song_downlist", route: "/song/downlist", module: m414 },
  { identifier: "toplist_detail_v2", route: "/toplist/detail/v2", module: m415 },
  { identifier: "hug_comment", route: "/hug/comment", module: m416 },
  { identifier: "style_album", route: "/style/album", module: m417 },
  { identifier: "batch", route: "/batch", module: m418 },
  { identifier: "personalized_privatecontent_list", route: "/personalized/privatecontent/list", module: m419 },
  { identifier: "user_account", route: "/user/account", module: m420 },
  { identifier: "song_url", route: "/song/url", module: m421 },
  { identifier: "ugc_user_devote", route: "/ugc/user/devote", module: m422 },
  { identifier: "top_list", route: "/top/list", module: m423 },
  { identifier: "record_recent_voice", route: "/record/recent/voice", module: m424 },
  { identifier: "personalized_mv", route: "/personalized/mv", module: m425 },
  { identifier: "msg_notices", route: "/msg/notices", module: m426 },
  { identifier: "musician_cloudbean_obtain", route: "/musician/cloudbean/obtain", module: m427 },
  { identifier: "mlog_to_video", route: "/mlog/to/video", module: m428 },
  { identifier: "login_qr_create", route: "/login/qr/create", module: m429 },
  { identifier: "sati_resource_sub", route: "/sati/resource/sub", module: m430 },
  { identifier: "user_social_status_rcmd", route: "/user/social/status/rcmd", module: m431 },
  { identifier: "dj_program_toplist", route: "/dj/program/toplist", module: m432 },
  { identifier: "listentogether_sync_list_command", route: "/listentogether/sync/list/command", module: m433 },
  { identifier: "listen_data_song_play_rank", route: "/listen/data/song/play/rank", module: m434 },
  { identifier: "comment_playlist", route: "/comment/playlist", module: m435 },
  { identifier: "send_playlist", route: "/send/playlist", module: m436 },
  { identifier: "album_privilege", route: "/album/privilege", module: m437 },
  { identifier: "record_recent_playlist", route: "/record/recent/playlist", module: m438 },
];
