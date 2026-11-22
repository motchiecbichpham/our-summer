--
-- PostgreSQL database dump
--


-- Dumped from database version 17.12 (Debian 17.12-1.pgdg13+1)
-- Dumped by pg_dump version 17.12 (Debian 17.12-1.pgdg13+1)


--
-- Name: unaccent; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS unaccent WITH SCHEMA public;


--
-- Name: EXTENSION unaccent; Type: COMMENT; Schema: -; Owner: -
--



--
-- Name: set_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
begin
  new.updated_at = now();
  return new;
end;
$$;




--
-- Name: app_user; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.app_user (
    id integer NOT NULL,
    email text NOT NULL,
    nickname text NOT NULL,
    password_hash text NOT NULL,
    preferred_lang text DEFAULT 'en'::text NOT NULL,
    last_sign_in_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    coach_enabled boolean DEFAULT true NOT NULL,
    CONSTRAINT app_user_email_check CHECK (((email = lower(email)) AND ((char_length(email) >= 3) AND (char_length(email) <= 254)))),
    CONSTRAINT app_user_nickname_check CHECK (((char_length(nickname) >= 1) AND (char_length(nickname) <= 40))),
    CONSTRAINT app_user_preferred_lang_check CHECK ((preferred_lang = ANY (ARRAY['en'::text, 'fr'::text, 'vi'::text])))
);


--
-- Name: app_user_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.app_user ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.app_user_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: case_study; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.case_study (
    id integer NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    short_description text NOT NULL,
    story_setting text NOT NULL,
    story_problem text NOT NULL,
    story_stakes text NOT NULL,
    real_world_note text,
    mission text NOT NULL,
    cover_image_alt text NOT NULL,
    location_name text NOT NULL,
    country_code character(2) NOT NULL,
    domain text NOT NULL,
    age_group text NOT NULL,
    difficulty smallint NOT NULL,
    estimated_minutes smallint NOT NULL,
    status text DEFAULT 'draft'::text NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    kit_id integer,
    output_image_url text,
    output_image_alt text,
    CONSTRAINT case_study_age_group_check CHECK ((age_group = ANY (ARRAY['primary'::text, 'secondary'::text, 'high_school'::text]))),
    CONSTRAINT case_study_country_code_check CHECK ((country_code ~ '^[A-Z]{2}$'::text)),
    CONSTRAINT case_study_difficulty_check CHECK (((difficulty >= 1) AND (difficulty <= 3))),
    CONSTRAINT case_study_domain_check CHECK ((domain = ANY (ARRAY['smart_home'::text, 'smart_city'::text, 'smart_farm'::text, 'health'::text, 'environment'::text]))),
    CONSTRAINT case_study_estimated_minutes_check CHECK ((estimated_minutes > 0)),
    CONSTRAINT case_study_mission_check CHECK (((char_length(mission) >= 1) AND (char_length(mission) <= 300))),
    CONSTRAINT case_study_name_check CHECK (((char_length(name) >= 1) AND (char_length(name) <= 80))),
    CONSTRAINT case_study_output_image_alt_check CHECK (((output_image_alt IS NULL) OR ((char_length(output_image_alt) >= 1) AND (char_length(output_image_alt) <= 200)))),
    CONSTRAINT case_study_real_world_note_check CHECK (((real_world_note IS NULL) OR ((char_length(real_world_note) >= 1) AND (char_length(real_world_note) <= 500)))),
    CONSTRAINT case_study_short_description_check CHECK (((char_length(short_description) >= 1) AND (char_length(short_description) <= 240))),
    CONSTRAINT case_study_slug_check CHECK ((slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'::text)),
    CONSTRAINT case_study_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'published'::text]))),
    CONSTRAINT case_study_story_problem_check CHECK (((char_length(story_problem) >= 1) AND (char_length(story_problem) <= 1000))),
    CONSTRAINT case_study_story_setting_check CHECK (((char_length(story_setting) >= 1) AND (char_length(story_setting) <= 1000))),
    CONSTRAINT case_study_story_stakes_check CHECK (((char_length(story_stakes) >= 1) AND (char_length(story_stakes) <= 500)))
);


--
-- Name: case_study_character; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.case_study_character (
    id integer NOT NULL,
    case_study_id integer NOT NULL,
    name text NOT NULL,
    role text NOT NULL,
    description text,
    avatar_url text,
    "position" smallint NOT NULL,
    CONSTRAINT case_study_character_description_check CHECK (((description IS NULL) OR ((char_length(description) >= 1) AND (char_length(description) <= 300)))),
    CONSTRAINT case_study_character_name_check CHECK (((char_length(name) >= 1) AND (char_length(name) <= 60))),
    CONSTRAINT case_study_character_role_check CHECK (((char_length(role) >= 1) AND (char_length(role) <= 80)))
);


--
-- Name: case_study_character_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.case_study_character ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.case_study_character_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: case_study_character_translation; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.case_study_character_translation (
    character_id integer NOT NULL,
    lang text NOT NULL,
    name text,
    role text,
    description text,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT case_study_character_translation_description_check CHECK (((description IS NULL) OR ((char_length(description) >= 1) AND (char_length(description) <= 300)))),
    CONSTRAINT case_study_character_translation_lang_check CHECK ((lang = ANY (ARRAY['fr'::text, 'vi'::text]))),
    CONSTRAINT case_study_character_translation_name_check CHECK (((name IS NULL) OR ((char_length(name) >= 1) AND (char_length(name) <= 60)))),
    CONSTRAINT case_study_character_translation_role_check CHECK (((role IS NULL) OR ((char_length(role) >= 1) AND (char_length(role) <= 80))))
);


--
-- Name: case_study_device; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.case_study_device (
    case_study_id integer NOT NULL,
    device_id integer NOT NULL,
    "position" smallint NOT NULL,
    quantity smallint DEFAULT 1 NOT NULL,
    purpose text,
    CONSTRAINT case_study_device_purpose_check CHECK (((purpose IS NULL) OR ((char_length(purpose) >= 1) AND (char_length(purpose) <= 160)))),
    CONSTRAINT case_study_device_quantity_check CHECK ((quantity >= 1))
);


--
-- Name: case_study_device_translation; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.case_study_device_translation (
    case_study_id integer NOT NULL,
    device_id integer NOT NULL,
    lang text NOT NULL,
    purpose text,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT case_study_device_translation_lang_check CHECK ((lang = ANY (ARRAY['fr'::text, 'vi'::text]))),
    CONSTRAINT case_study_device_translation_purpose_check CHECK (((purpose IS NULL) OR ((char_length(purpose) >= 1) AND (char_length(purpose) <= 160))))
);


--
-- Name: case_study_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.case_study ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.case_study_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: case_study_image; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.case_study_image (
    case_study_id integer NOT NULL,
    role text NOT NULL,
    content_type text NOT NULL,
    data bytea NOT NULL,
    sha256 text GENERATED ALWAYS AS (encode(sha256(data), 'hex'::text)) STORED,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT case_study_image_content_type_check CHECK ((content_type = ANY (ARRAY['image/jpeg'::text, 'image/png'::text, 'image/webp'::text, 'image/svg+xml'::text]))),
    CONSTRAINT case_study_image_data_check CHECK (((octet_length(data) >= 1) AND (octet_length(data) <= 2097152))),
    CONSTRAINT case_study_image_role_check CHECK ((role = 'cover'::text))
);


--
-- Name: case_study_progress; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.case_study_progress (
    user_id integer NOT NULL,
    case_study_id integer NOT NULL,
    status text NOT NULL,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    last_opened_at timestamp with time zone DEFAULT now() NOT NULL,
    finished_at timestamp with time zone,
    board jsonb,
    board_version integer DEFAULT 0 NOT NULL,
    active_seconds integer DEFAULT 0 NOT NULL,
    last_tick_at timestamp with time zone,
    mistakes integer DEFAULT 0 NOT NULL,
    attempt smallint DEFAULT 1 NOT NULL,
    attempt_finished_at timestamp with time zone,
    best_seconds integer,
    CONSTRAINT case_study_progress_active_seconds_check CHECK ((active_seconds >= 0)),
    CONSTRAINT case_study_progress_attempt_check CHECK ((attempt >= 1)),
    CONSTRAINT case_study_progress_best_seconds_check CHECK (((best_seconds IS NULL) OR (best_seconds >= 0))),
    CONSTRAINT case_study_progress_board_version_check CHECK ((board_version >= 0)),
    CONSTRAINT case_study_progress_finished_at_check CHECK (((status = 'finished'::text) = (finished_at IS NOT NULL))),
    CONSTRAINT case_study_progress_mistakes_check CHECK ((mistakes >= 0)),
    CONSTRAINT case_study_progress_status_check CHECK ((status = ANY (ARRAY['in_progress'::text, 'finished'::text])))
);


--
-- Name: case_study_translation; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.case_study_translation (
    case_study_id integer NOT NULL,
    lang text NOT NULL,
    name text,
    short_description text,
    story_setting text,
    story_problem text,
    story_stakes text,
    real_world_note text,
    mission text,
    location_name text,
    cover_image_alt text,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    output_image_alt text,
    CONSTRAINT case_study_translation_cover_image_alt_check CHECK (((cover_image_alt IS NULL) OR (char_length(cover_image_alt) >= 1))),
    CONSTRAINT case_study_translation_lang_check CHECK ((lang = ANY (ARRAY['fr'::text, 'vi'::text]))),
    CONSTRAINT case_study_translation_location_name_check CHECK (((location_name IS NULL) OR (char_length(location_name) >= 1))),
    CONSTRAINT case_study_translation_mission_check CHECK (((mission IS NULL) OR ((char_length(mission) >= 1) AND (char_length(mission) <= 300)))),
    CONSTRAINT case_study_translation_name_check CHECK (((name IS NULL) OR ((char_length(name) >= 1) AND (char_length(name) <= 80)))),
    CONSTRAINT case_study_translation_output_image_alt_check CHECK (((output_image_alt IS NULL) OR ((char_length(output_image_alt) >= 1) AND (char_length(output_image_alt) <= 200)))),
    CONSTRAINT case_study_translation_real_world_note_check CHECK (((real_world_note IS NULL) OR ((char_length(real_world_note) >= 1) AND (char_length(real_world_note) <= 500)))),
    CONSTRAINT case_study_translation_short_description_check CHECK (((short_description IS NULL) OR ((char_length(short_description) >= 1) AND (char_length(short_description) <= 240)))),
    CONSTRAINT case_study_translation_story_problem_check CHECK (((story_problem IS NULL) OR ((char_length(story_problem) >= 1) AND (char_length(story_problem) <= 1000)))),
    CONSTRAINT case_study_translation_story_setting_check CHECK (((story_setting IS NULL) OR ((char_length(story_setting) >= 1) AND (char_length(story_setting) <= 1000)))),
    CONSTRAINT case_study_translation_story_stakes_check CHECK (((story_stakes IS NULL) OR ((char_length(story_stakes) >= 1) AND (char_length(story_stakes) <= 500))))
);


--
-- Name: device; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.device (
    id integer NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    kind text NOT NULL,
    short_description text NOT NULL,
    icon text,
    model_url text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT device_kind_check CHECK ((kind = ANY (ARRAY['sensor'::text, 'actuator'::text, 'controller'::text, 'connectivity'::text]))),
    CONSTRAINT device_name_check CHECK (((char_length(name) >= 1) AND (char_length(name) <= 60))),
    CONSTRAINT device_short_description_check CHECK (((char_length(short_description) >= 1) AND (char_length(short_description) <= 160))),
    CONSTRAINT device_slug_check CHECK ((slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'::text))
);


--
-- Name: device_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.device ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.device_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: device_translation; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.device_translation (
    device_id integer NOT NULL,
    lang text NOT NULL,
    name text,
    short_description text,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT device_translation_lang_check CHECK ((lang = ANY (ARRAY['fr'::text, 'vi'::text]))),
    CONSTRAINT device_translation_name_check CHECK (((name IS NULL) OR ((char_length(name) >= 1) AND (char_length(name) <= 60)))),
    CONSTRAINT device_translation_short_description_check CHECK (((short_description IS NULL) OR ((char_length(short_description) >= 1) AND (char_length(short_description) <= 160))))
);


--
-- Name: experiment; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.experiment (
    id integer NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    short_description text NOT NULL,
    phenomenon text NOT NULL,
    cover_image_alt text NOT NULL,
    topic text NOT NULL,
    age_group text NOT NULL,
    difficulty smallint NOT NULL,
    estimated_minutes smallint NOT NULL,
    status text DEFAULT 'draft'::text NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    needs_adult boolean DEFAULT false NOT NULL,
    CONSTRAINT experiment_age_group_check CHECK ((age_group = ANY (ARRAY['primary'::text, 'secondary'::text, 'high_school'::text]))),
    CONSTRAINT experiment_difficulty_check CHECK (((difficulty >= 1) AND (difficulty <= 3))),
    CONSTRAINT experiment_estimated_minutes_check CHECK ((estimated_minutes > 0)),
    CONSTRAINT experiment_name_check CHECK (((char_length(name) >= 1) AND (char_length(name) <= 80))),
    CONSTRAINT experiment_phenomenon_check CHECK (((char_length(phenomenon) >= 1) AND (char_length(phenomenon) <= 500))),
    CONSTRAINT experiment_short_description_check CHECK (((char_length(short_description) >= 1) AND (char_length(short_description) <= 240))),
    CONSTRAINT experiment_slug_check CHECK ((slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'::text)),
    CONSTRAINT experiment_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'published'::text]))),
    CONSTRAINT experiment_topic_check CHECK ((topic = ANY (ARRAY['acid_base'::text, 'gases'::text, 'colour_change'::text, 'mixtures'::text, 'crystals'::text])))
);


--
-- Name: experiment_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.experiment ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.experiment_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: experiment_image; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.experiment_image (
    experiment_id integer NOT NULL,
    role text NOT NULL,
    content_type text NOT NULL,
    data bytea NOT NULL,
    sha256 text GENERATED ALWAYS AS (encode(sha256(data), 'hex'::text)) STORED,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT experiment_image_content_type_check CHECK ((content_type = ANY (ARRAY['image/jpeg'::text, 'image/png'::text, 'image/webp'::text, 'image/svg+xml'::text]))),
    CONSTRAINT experiment_image_data_check CHECK (((octet_length(data) >= 1) AND (octet_length(data) <= 2097152))),
    CONSTRAINT experiment_image_role_check CHECK ((role = 'cover'::text))
);


--
-- Name: experiment_material; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.experiment_material (
    experiment_id integer NOT NULL,
    material_id integer NOT NULL,
    "position" smallint NOT NULL,
    amount text,
    CONSTRAINT experiment_material_amount_check CHECK (((amount IS NULL) OR ((char_length(amount) >= 1) AND (char_length(amount) <= 60)))),
    CONSTRAINT experiment_material_position_check CHECK (("position" >= 0))
);


--
-- Name: experiment_material_image; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.experiment_material_image (
    experiment_id integer NOT NULL,
    material_id integer NOT NULL,
    view text NOT NULL,
    content_type text NOT NULL,
    data bytea NOT NULL,
    sha256 text GENERATED ALWAYS AS (encode(sha256(data), 'hex'::text)) STORED,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT experiment_material_image_content_type_check CHECK ((content_type = ANY (ARRAY['image/jpeg'::text, 'image/png'::text, 'image/webp'::text, 'image/svg+xml'::text]))),
    CONSTRAINT experiment_material_image_data_check CHECK (((octet_length(data) >= 1) AND (octet_length(data) <= 2097152))),
    CONSTRAINT experiment_material_image_view_check CHECK ((view = ANY (ARRAY['front-right'::text, 'back-right'::text, 'back-left'::text, 'front-left'::text, 'top'::text, 'bottom'::text])))
);


--
-- Name: experiment_material_translation; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.experiment_material_translation (
    experiment_id integer NOT NULL,
    material_id integer NOT NULL,
    lang text NOT NULL,
    amount text,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT experiment_material_translation_amount_check CHECK (((amount IS NULL) OR ((char_length(amount) >= 1) AND (char_length(amount) <= 60)))),
    CONSTRAINT experiment_material_translation_lang_check CHECK ((lang = ANY (ARRAY['fr'::text, 'vi'::text])))
);


--
-- Name: experiment_safety; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.experiment_safety (
    id integer NOT NULL,
    experiment_id integer NOT NULL,
    "position" smallint NOT NULL,
    text text NOT NULL,
    CONSTRAINT experiment_safety_position_check CHECK (("position" >= 1)),
    CONSTRAINT experiment_safety_text_check CHECK (((char_length(text) >= 1) AND (char_length(text) <= 200)))
);


--
-- Name: experiment_safety_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.experiment_safety ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.experiment_safety_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: experiment_safety_translation; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.experiment_safety_translation (
    safety_id integer NOT NULL,
    lang text NOT NULL,
    text text,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT experiment_safety_translation_lang_check CHECK ((lang = ANY (ARRAY['fr'::text, 'vi'::text]))),
    CONSTRAINT experiment_safety_translation_text_check CHECK (((text IS NULL) OR ((char_length(text) >= 1) AND (char_length(text) <= 200))))
);


--
-- Name: experiment_step; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.experiment_step (
    id integer NOT NULL,
    experiment_id integer NOT NULL,
    "position" smallint NOT NULL,
    text text NOT NULL,
    CONSTRAINT experiment_step_position_check CHECK (("position" >= 1)),
    CONSTRAINT experiment_step_text_check CHECK (((char_length(text) >= 1) AND (char_length(text) <= 300)))
);


--
-- Name: experiment_step_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.experiment_step ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.experiment_step_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: experiment_step_translation; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.experiment_step_translation (
    step_id integer NOT NULL,
    lang text NOT NULL,
    text text,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT experiment_step_translation_lang_check CHECK ((lang = ANY (ARRAY['fr'::text, 'vi'::text]))),
    CONSTRAINT experiment_step_translation_text_check CHECK (((text IS NULL) OR ((char_length(text) >= 1) AND (char_length(text) <= 300))))
);


--
-- Name: experiment_translation; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.experiment_translation (
    experiment_id integer NOT NULL,
    lang text NOT NULL,
    name text,
    short_description text,
    phenomenon text,
    cover_image_alt text,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT experiment_translation_cover_image_alt_check CHECK (((cover_image_alt IS NULL) OR (char_length(cover_image_alt) >= 1))),
    CONSTRAINT experiment_translation_lang_check CHECK ((lang = ANY (ARRAY['fr'::text, 'vi'::text]))),
    CONSTRAINT experiment_translation_name_check CHECK (((name IS NULL) OR ((char_length(name) >= 1) AND (char_length(name) <= 80)))),
    CONSTRAINT experiment_translation_phenomenon_check CHECK (((phenomenon IS NULL) OR ((char_length(phenomenon) >= 1) AND (char_length(phenomenon) <= 500)))),
    CONSTRAINT experiment_translation_short_description_check CHECK (((short_description IS NULL) OR ((char_length(short_description) >= 1) AND (char_length(short_description) <= 240))))
);


--
-- Name: kit; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.kit (
    id integer NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    maker text NOT NULL,
    url text,
    image_url text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT kit_maker_check CHECK (((char_length(maker) >= 1) AND (char_length(maker) <= 80))),
    CONSTRAINT kit_name_check CHECK (((char_length(name) >= 1) AND (char_length(name) <= 80))),
    CONSTRAINT kit_slug_check CHECK ((slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'::text))
);


--
-- Name: kit_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.kit ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.kit_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: material; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.material (
    id integer NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    kind text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT material_kind_check CHECK ((kind = ANY (ARRAY['ingredient'::text, 'equipment'::text]))),
    CONSTRAINT material_name_check CHECK (((char_length(name) >= 1) AND (char_length(name) <= 60))),
    CONSTRAINT material_slug_check CHECK ((slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'::text))
);


--
-- Name: material_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.material ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.material_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: material_translation; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.material_translation (
    material_id integer NOT NULL,
    lang text NOT NULL,
    name text,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT material_translation_lang_check CHECK ((lang = ANY (ARRAY['fr'::text, 'vi'::text]))),
    CONSTRAINT material_translation_name_check CHECK (((name IS NULL) OR ((char_length(name) >= 1) AND (char_length(name) <= 60))))
);


--
-- Name: practice_fact; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.practice_fact (
    id integer NOT NULL,
    case_study_id integer NOT NULL,
    role text NOT NULL,
    action text NOT NULL,
    subject_device_id integer NOT NULL,
    subject_instance smallint DEFAULT 1 NOT NULL,
    subject_anchor text,
    target_device_id integer,
    target_scenery text,
    target_instance smallint,
    target_anchor text,
    CONSTRAINT practice_fact_action_check CHECK ((action = ANY (ARRAY['connect'::text, 'connect_cable'::text, 'connect_wire'::text, 'plug_in'::text, 'insert'::text, 'attach'::text, 'mount'::text, 'secure'::text, 'tighten'::text, 'push'::text]))),
    CONSTRAINT practice_fact_role_check CHECK ((role = ANY (ARRAY['start'::text, 'goal'::text]))),
    CONSTRAINT practice_fact_subject_anchor_check CHECK (((subject_anchor IS NULL) OR (subject_anchor ~ '^[a-z0-9]+(-[a-z0-9]+)*$'::text))),
    CONSTRAINT practice_fact_subject_instance_check CHECK ((subject_instance >= 1)),
    CONSTRAINT practice_fact_target_anchor_check CHECK (((target_anchor IS NULL) OR (target_anchor ~ '^[a-z0-9]+(-[a-z0-9]+)*$'::text))),
    CONSTRAINT practice_fact_target_check CHECK (
CASE
    WHEN (action = ANY (ARRAY['connect'::text, 'connect_cable'::text, 'connect_wire'::text, 'plug_in'::text, 'insert'::text, 'attach'::text, 'mount'::text])) THEN ((num_nonnulls(target_device_id, target_scenery) = 1) AND (target_anchor IS NOT NULL))
    ELSE ((target_device_id IS NULL) AND (target_scenery IS NULL) AND (target_instance IS NULL) AND (target_anchor IS NULL))
END),
    CONSTRAINT practice_fact_target_instance_check CHECK (((target_instance IS NULL) OR (target_instance >= 1))),
    CONSTRAINT practice_fact_target_scenery_check CHECK (((target_scenery IS NULL) OR (target_scenery ~ '^[a-z0-9]+(-[a-z0-9]+)*$'::text)))
);


--
-- Name: practice_fact_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.practice_fact ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.practice_fact_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: user_session; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_session (
    token_hash bytea NOT NULL,
    user_id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone NOT NULL
);


--
-- Name: app_user app_user_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.app_user
    ADD CONSTRAINT app_user_pkey PRIMARY KEY (id);


--
-- Name: case_study_character case_study_character_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.case_study_character
    ADD CONSTRAINT case_study_character_pkey PRIMARY KEY (id);


--
-- Name: case_study_character_translation case_study_character_translation_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.case_study_character_translation
    ADD CONSTRAINT case_study_character_translation_pkey PRIMARY KEY (character_id, lang);


--
-- Name: case_study_device case_study_device_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.case_study_device
    ADD CONSTRAINT case_study_device_pkey PRIMARY KEY (case_study_id, device_id);


--
-- Name: case_study_device_translation case_study_device_translation_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.case_study_device_translation
    ADD CONSTRAINT case_study_device_translation_pkey PRIMARY KEY (case_study_id, device_id, lang);


--
-- Name: case_study_image case_study_image_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.case_study_image
    ADD CONSTRAINT case_study_image_pkey PRIMARY KEY (case_study_id, role);


--
-- Name: case_study case_study_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.case_study
    ADD CONSTRAINT case_study_pkey PRIMARY KEY (id);


--
-- Name: case_study_progress case_study_progress_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.case_study_progress
    ADD CONSTRAINT case_study_progress_pkey PRIMARY KEY (user_id, case_study_id);


--
-- Name: case_study case_study_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.case_study
    ADD CONSTRAINT case_study_slug_key UNIQUE (slug);


--
-- Name: case_study_translation case_study_translation_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.case_study_translation
    ADD CONSTRAINT case_study_translation_pkey PRIMARY KEY (case_study_id, lang);


--
-- Name: device device_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.device
    ADD CONSTRAINT device_pkey PRIMARY KEY (id);


--
-- Name: device device_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.device
    ADD CONSTRAINT device_slug_key UNIQUE (slug);


--
-- Name: device_translation device_translation_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.device_translation
    ADD CONSTRAINT device_translation_pkey PRIMARY KEY (device_id, lang);


--
-- Name: experiment_image experiment_image_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment_image
    ADD CONSTRAINT experiment_image_pkey PRIMARY KEY (experiment_id, role);


--
-- Name: experiment_material experiment_material_experiment_id_position_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment_material
    ADD CONSTRAINT experiment_material_experiment_id_position_key UNIQUE (experiment_id, "position");


--
-- Name: experiment_material_image experiment_material_image_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment_material_image
    ADD CONSTRAINT experiment_material_image_pkey PRIMARY KEY (experiment_id, material_id, view);


--
-- Name: experiment_material experiment_material_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment_material
    ADD CONSTRAINT experiment_material_pkey PRIMARY KEY (experiment_id, material_id);


--
-- Name: experiment_material_translation experiment_material_translation_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment_material_translation
    ADD CONSTRAINT experiment_material_translation_pkey PRIMARY KEY (experiment_id, material_id, lang);


--
-- Name: experiment experiment_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment
    ADD CONSTRAINT experiment_pkey PRIMARY KEY (id);


--
-- Name: experiment_safety experiment_safety_experiment_id_position_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment_safety
    ADD CONSTRAINT experiment_safety_experiment_id_position_key UNIQUE (experiment_id, "position");


--
-- Name: experiment_safety experiment_safety_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment_safety
    ADD CONSTRAINT experiment_safety_pkey PRIMARY KEY (id);


--
-- Name: experiment_safety_translation experiment_safety_translation_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment_safety_translation
    ADD CONSTRAINT experiment_safety_translation_pkey PRIMARY KEY (safety_id, lang);


--
-- Name: experiment experiment_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment
    ADD CONSTRAINT experiment_slug_key UNIQUE (slug);


--
-- Name: experiment_step experiment_step_experiment_id_position_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment_step
    ADD CONSTRAINT experiment_step_experiment_id_position_key UNIQUE (experiment_id, "position");


--
-- Name: experiment_step experiment_step_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment_step
    ADD CONSTRAINT experiment_step_pkey PRIMARY KEY (id);


--
-- Name: experiment_step_translation experiment_step_translation_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment_step_translation
    ADD CONSTRAINT experiment_step_translation_pkey PRIMARY KEY (step_id, lang);


--
-- Name: experiment_translation experiment_translation_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment_translation
    ADD CONSTRAINT experiment_translation_pkey PRIMARY KEY (experiment_id, lang);


--
-- Name: kit kit_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.kit
    ADD CONSTRAINT kit_pkey PRIMARY KEY (id);


--
-- Name: kit kit_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.kit
    ADD CONSTRAINT kit_slug_key UNIQUE (slug);


--
-- Name: material material_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.material
    ADD CONSTRAINT material_pkey PRIMARY KEY (id);


--
-- Name: material material_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.material
    ADD CONSTRAINT material_slug_key UNIQUE (slug);


--
-- Name: material_translation material_translation_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.material_translation
    ADD CONSTRAINT material_translation_pkey PRIMARY KEY (material_id, lang);


--
-- Name: practice_fact practice_fact_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.practice_fact
    ADD CONSTRAINT practice_fact_pkey PRIMARY KEY (id);


--
-- Name: user_session user_session_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_session
    ADD CONSTRAINT user_session_pkey PRIMARY KEY (token_hash);


--
-- Name: app_user_email_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX app_user_email_key ON public.app_user USING btree (email);


--
-- Name: case_study_character_case_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX case_study_character_case_idx ON public.case_study_character USING btree (case_study_id, "position");


--
-- Name: case_study_kit_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX case_study_kit_idx ON public.case_study USING btree (kit_id);


--
-- Name: case_study_listing_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX case_study_listing_idx ON public.case_study USING btree (status, sort_order, id);


--
-- Name: case_study_progress_case_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX case_study_progress_case_idx ON public.case_study_progress USING btree (case_study_id);


--
-- Name: case_study_progress_user_opened_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX case_study_progress_user_opened_idx ON public.case_study_progress USING btree (user_id, last_opened_at DESC);


--
-- Name: experiment_listing_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX experiment_listing_idx ON public.experiment USING btree (status, sort_order, id);


--
-- Name: experiment_material_material_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX experiment_material_material_idx ON public.experiment_material USING btree (material_id);


--
-- Name: practice_fact_case_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX practice_fact_case_idx ON public.practice_fact USING btree (case_study_id, role);


--
-- Name: practice_fact_unique_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX practice_fact_unique_idx ON public.practice_fact USING btree (case_study_id, role, action, subject_device_id, subject_instance, COALESCE(subject_anchor, ''::text), COALESCE(target_device_id, 0), COALESCE(target_scenery, ''::text), COALESCE((target_instance)::integer, 1), COALESCE(target_anchor, ''::text));


--
-- Name: user_session_expires_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX user_session_expires_idx ON public.user_session USING btree (expires_at);


--
-- Name: user_session_user_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX user_session_user_idx ON public.user_session USING btree (user_id);


--
-- Name: app_user app_user_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER app_user_set_updated_at BEFORE UPDATE ON public.app_user FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: case_study_character_translation case_study_character_translation_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER case_study_character_translation_set_updated_at BEFORE UPDATE ON public.case_study_character_translation FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: case_study_device_translation case_study_device_translation_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER case_study_device_translation_set_updated_at BEFORE UPDATE ON public.case_study_device_translation FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: case_study_image case_study_image_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER case_study_image_set_updated_at BEFORE UPDATE ON public.case_study_image FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: case_study case_study_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER case_study_set_updated_at BEFORE UPDATE ON public.case_study FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: case_study_translation case_study_translation_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER case_study_translation_set_updated_at BEFORE UPDATE ON public.case_study_translation FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: device device_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER device_set_updated_at BEFORE UPDATE ON public.device FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: device_translation device_translation_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER device_translation_set_updated_at BEFORE UPDATE ON public.device_translation FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: experiment_image experiment_image_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER experiment_image_set_updated_at BEFORE UPDATE ON public.experiment_image FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: experiment_material_image experiment_material_image_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER experiment_material_image_set_updated_at BEFORE UPDATE ON public.experiment_material_image FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: experiment_material_translation experiment_material_translation_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER experiment_material_translation_set_updated_at BEFORE UPDATE ON public.experiment_material_translation FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: experiment_safety_translation experiment_safety_translation_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER experiment_safety_translation_set_updated_at BEFORE UPDATE ON public.experiment_safety_translation FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: experiment experiment_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER experiment_set_updated_at BEFORE UPDATE ON public.experiment FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: experiment_step_translation experiment_step_translation_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER experiment_step_translation_set_updated_at BEFORE UPDATE ON public.experiment_step_translation FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: experiment_translation experiment_translation_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER experiment_translation_set_updated_at BEFORE UPDATE ON public.experiment_translation FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: kit kit_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER kit_set_updated_at BEFORE UPDATE ON public.kit FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: material material_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER material_set_updated_at BEFORE UPDATE ON public.material FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: material_translation material_translation_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER material_translation_set_updated_at BEFORE UPDATE ON public.material_translation FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: case_study_character case_study_character_case_study_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.case_study_character
    ADD CONSTRAINT case_study_character_case_study_id_fkey FOREIGN KEY (case_study_id) REFERENCES public.case_study(id) ON DELETE CASCADE;


--
-- Name: case_study_character_translation case_study_character_translation_character_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.case_study_character_translation
    ADD CONSTRAINT case_study_character_translation_character_id_fkey FOREIGN KEY (character_id) REFERENCES public.case_study_character(id) ON DELETE CASCADE;


--
-- Name: case_study_device case_study_device_case_study_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.case_study_device
    ADD CONSTRAINT case_study_device_case_study_id_fkey FOREIGN KEY (case_study_id) REFERENCES public.case_study(id) ON DELETE CASCADE;


--
-- Name: case_study_device case_study_device_device_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.case_study_device
    ADD CONSTRAINT case_study_device_device_id_fkey FOREIGN KEY (device_id) REFERENCES public.device(id) ON DELETE RESTRICT;


--
-- Name: case_study_device_translation case_study_device_translation_case_study_id_device_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.case_study_device_translation
    ADD CONSTRAINT case_study_device_translation_case_study_id_device_id_fkey FOREIGN KEY (case_study_id, device_id) REFERENCES public.case_study_device(case_study_id, device_id) ON DELETE CASCADE;


--
-- Name: case_study_image case_study_image_case_study_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.case_study_image
    ADD CONSTRAINT case_study_image_case_study_id_fkey FOREIGN KEY (case_study_id) REFERENCES public.case_study(id) ON DELETE CASCADE;


--
-- Name: case_study case_study_kit_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.case_study
    ADD CONSTRAINT case_study_kit_id_fkey FOREIGN KEY (kit_id) REFERENCES public.kit(id) ON DELETE RESTRICT;


--
-- Name: case_study_progress case_study_progress_case_study_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.case_study_progress
    ADD CONSTRAINT case_study_progress_case_study_id_fkey FOREIGN KEY (case_study_id) REFERENCES public.case_study(id) ON DELETE CASCADE;


--
-- Name: case_study_progress case_study_progress_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.case_study_progress
    ADD CONSTRAINT case_study_progress_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.app_user(id) ON DELETE CASCADE;


--
-- Name: case_study_translation case_study_translation_case_study_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.case_study_translation
    ADD CONSTRAINT case_study_translation_case_study_id_fkey FOREIGN KEY (case_study_id) REFERENCES public.case_study(id) ON DELETE CASCADE;


--
-- Name: device_translation device_translation_device_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.device_translation
    ADD CONSTRAINT device_translation_device_id_fkey FOREIGN KEY (device_id) REFERENCES public.device(id) ON DELETE CASCADE;


--
-- Name: experiment_image experiment_image_experiment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment_image
    ADD CONSTRAINT experiment_image_experiment_id_fkey FOREIGN KEY (experiment_id) REFERENCES public.experiment(id) ON DELETE CASCADE;


--
-- Name: experiment_material experiment_material_experiment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment_material
    ADD CONSTRAINT experiment_material_experiment_id_fkey FOREIGN KEY (experiment_id) REFERENCES public.experiment(id) ON DELETE CASCADE;


--
-- Name: experiment_material_image experiment_material_image_experiment_id_material_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment_material_image
    ADD CONSTRAINT experiment_material_image_experiment_id_material_id_fkey FOREIGN KEY (experiment_id, material_id) REFERENCES public.experiment_material(experiment_id, material_id) ON DELETE CASCADE;


--
-- Name: experiment_material experiment_material_material_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment_material
    ADD CONSTRAINT experiment_material_material_id_fkey FOREIGN KEY (material_id) REFERENCES public.material(id) ON DELETE RESTRICT;


--
-- Name: experiment_material_translation experiment_material_translation_experiment_id_material_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment_material_translation
    ADD CONSTRAINT experiment_material_translation_experiment_id_material_id_fkey FOREIGN KEY (experiment_id, material_id) REFERENCES public.experiment_material(experiment_id, material_id) ON DELETE CASCADE;


--
-- Name: experiment_safety experiment_safety_experiment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment_safety
    ADD CONSTRAINT experiment_safety_experiment_id_fkey FOREIGN KEY (experiment_id) REFERENCES public.experiment(id) ON DELETE CASCADE;


--
-- Name: experiment_safety_translation experiment_safety_translation_safety_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment_safety_translation
    ADD CONSTRAINT experiment_safety_translation_safety_id_fkey FOREIGN KEY (safety_id) REFERENCES public.experiment_safety(id) ON DELETE CASCADE;


--
-- Name: experiment_step experiment_step_experiment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment_step
    ADD CONSTRAINT experiment_step_experiment_id_fkey FOREIGN KEY (experiment_id) REFERENCES public.experiment(id) ON DELETE CASCADE;


--
-- Name: experiment_step_translation experiment_step_translation_step_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment_step_translation
    ADD CONSTRAINT experiment_step_translation_step_id_fkey FOREIGN KEY (step_id) REFERENCES public.experiment_step(id) ON DELETE CASCADE;


--
-- Name: experiment_translation experiment_translation_experiment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiment_translation
    ADD CONSTRAINT experiment_translation_experiment_id_fkey FOREIGN KEY (experiment_id) REFERENCES public.experiment(id) ON DELETE CASCADE;


--
-- Name: material_translation material_translation_material_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.material_translation
    ADD CONSTRAINT material_translation_material_id_fkey FOREIGN KEY (material_id) REFERENCES public.material(id) ON DELETE CASCADE;


--
-- Name: practice_fact practice_fact_case_study_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.practice_fact
    ADD CONSTRAINT practice_fact_case_study_id_fkey FOREIGN KEY (case_study_id) REFERENCES public.case_study(id) ON DELETE CASCADE;


--
-- Name: practice_fact practice_fact_case_study_id_subject_device_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.practice_fact
    ADD CONSTRAINT practice_fact_case_study_id_subject_device_id_fkey FOREIGN KEY (case_study_id, subject_device_id) REFERENCES public.case_study_device(case_study_id, device_id) ON DELETE CASCADE;


--
-- Name: practice_fact practice_fact_case_study_id_target_device_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.practice_fact
    ADD CONSTRAINT practice_fact_case_study_id_target_device_id_fkey FOREIGN KEY (case_study_id, target_device_id) REFERENCES public.case_study_device(case_study_id, device_id) ON DELETE CASCADE;


--
-- Name: user_session user_session_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_session
    ADD CONSTRAINT user_session_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.app_user(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--


