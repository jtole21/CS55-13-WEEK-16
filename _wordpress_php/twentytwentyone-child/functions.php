<?php
    // everything between open and close php is interpreted on server by php interpreter
    
    // step 1. tell wp api to load our parent theme's css styles
    // in 2 parts: (1) calling a built-function in wp api named add_action() that extend the wp api with custom code
    // add_action() takes 2 args: string for the api hook we want to extend, string name of custom function
    add_action ('wp_enqueue_scripts', 'enqueue_parent_styles');

    // (2) define our own custom function that holds the code we are using to extend the wp api
    function enqueue_parent_styles() {
        wp_enqueue_style( 'parent-style', get_template_directory_uri() . '/style.css');
    }

    // step 2. tell wp api to register a new REST url endpoint
    // in 2 parts: (1) calling built-in add_action() to extend the wp api with custom code
    add_action('rest_api_init', 'register_my_route');

    // (2) our custom function to register the new REST endpoint URL
    function register_my_route() {
        // register_rest_route() takes 3 arguments
        // 1: root url for our rest route
        // 2: rest of url for our rest route, including any URL parameter we want to get
        // 3: associative array with two named elements, 'methods' and 'callback'
        register_rest_route(
            'twentytwentyone-child/v1',
            '/latest-posts/(?P<category_id>\d+)',
            array(
                'methods' => 'GET',
                'callback' => 'get_latest_posts_by_category',
                'permission_callback' => '__return_true'
            )
        );
    }

    // step 3. define our custom callback function that WP will run when the REST API endpoint URL we defined is received
    function get_latest_posts_by_category($request) {
        // we need to get out of the $request the category_id value WP passed us
        $args = array(
            'category' => $request['category_id']
        );
        // now we can call the built-in function in the wp api named get_ posts()
        // get_posts() takes a single associative array as an argument
        $posts = get_posts( $args );

        // check to make sure wp returned at least one post
        if ( empty($posts) ) {
            return new WP_Error(
                'empty_category',
                'There are no posts to display',
                array ('status' => 404)
            );
        }
       // if we make it to here. wp get_posts() returned at least one post
       // so let us send back the data for the found post (s)
       $response = new WP_REST_Response($posts);
       $response -> set_status(200); // HTTP OK status code

       // now we send back the rest response object filled up with all of the posts we found
       return $response;
    }

    // week 13 and week 14: three custom post types, each with three Secure Custom Fields

    add_action('init', 'register_recipe_post_type');

    function register_recipe_post_type() {
        register_post_type(
            'recipe',
            array(
                'labels' => array(
                    'name' => 'Recipes',
                    'singular_name' => 'Recipe',
                ),
                'public' => true,
                'show_in_rest' => true,
                'has_archive' => true,
                'menu_icon' => 'dashicons-food',
                'supports' => array('title', 'editor'),
            )
        );
    }

    add_action('init', 'register_restaurant_post_type');

    function register_restaurant_post_type() {
        register_post_type(
            'restaurant',
            array(
                'labels' => array(
                    'name' => 'Restaurants',
                    'singular_name' => 'Restaurant',
                ),
                'public' => true,
                'show_in_rest' => true,
                'has_archive' => true,
                'menu_icon' => 'dashicons-store',
                'supports' => array('title', 'editor'),
            )
        );
    }

    add_action('init', 'register_chef_post_type');

    function register_chef_post_type() {
        register_post_type(
            'chef',
            array(
                'labels' => array(
                    'name' => 'Chefs',
                    'singular_name' => 'Chef',
                ),
                'public' => true,
                'show_in_rest' => true,
                'has_archive' => true,
                'menu_icon' => 'dashicons-admin-users',
                'supports' => array('title', 'editor'),
            )
        );
    }

    add_action('acf/init', 'register_recipe_field_group');

    function register_recipe_field_group() {
        if ( ! function_exists('acf_add_local_field_group') ) {
            return;
        }

        acf_add_local_field_group(
            array(
                'key' => 'group_recipe_details',
                'title' => 'Recipe Details',
                'fields' => array(
                    array(
                        'key' => 'field_recipe_cuisine',
                        'label' => 'Cuisine',
                        'name' => 'cuisine',
                        'type' => 'text',
                    ),
                    array(
                        'key' => 'field_recipe_prep_time',
                        'label' => 'Prep Time',
                        'name' => 'prep_time',
                        'type' => 'text',
                    ),
                    array(
                        'key' => 'field_recipe_servings',
                        'label' => 'Servings',
                        'name' => 'servings',
                        'type' => 'text',
                    ),
                    array(
                        'key' => 'field_recipe_difficulty',
                        'label' => 'Difficulty',
                        'name' => 'difficulty',
                        'type' => 'text',
                    ),
                    array(
                        'key' => 'field_recipe_photo',
                        'label' => 'Photo',
                        'name' => 'photo',
                        'type' => 'image',
                        'return_format' => 'array',
                        'preview_size' => 'medium',
                        'library' => 'all',
                    ),
                ),
                'location' => array(
                    array(
                        array(
                            'param' => 'post_type',
                            'operator' => '==',
                            'value' => 'recipe',
                        ),
                    ),
                ),
                'show_in_rest' => 1,
            )
        );
    }

    add_action('acf/init', 'register_restaurant_field_group');

    function register_restaurant_field_group() {
        if ( ! function_exists('acf_add_local_field_group') ) {
            return;
        }

        acf_add_local_field_group(
            array(
                'key' => 'group_restaurant_details',
                'title' => 'Restaurant Details',
                'fields' => array(
                    array(
                        'key' => 'field_restaurant_neighborhood',
                        'label' => 'Neighborhood',
                        'name' => 'neighborhood',
                        'type' => 'text',
                    ),
                    array(
                        'key' => 'field_restaurant_price',
                        'label' => 'Price',
                        'name' => 'price',
                        'type' => 'text',
                    ),
                    array(
                        'key' => 'field_restaurant_specialty',
                        'label' => 'Specialty',
                        'name' => 'specialty',
                        'type' => 'text',
                    ),
                    array(
                        'key' => 'field_restaurant_seating',
                        'label' => 'Seating',
                        'name' => 'seating',
                        'type' => 'text',
                    ),
                    array(
                        'key' => 'field_restaurant_photo',
                        'label' => 'Photo',
                        'name' => 'photo',
                        'type' => 'image',
                        'return_format' => 'array',
                        'preview_size' => 'medium',
                        'library' => 'all',
                    ),
                ),
                'location' => array(
                    array(
                        array(
                            'param' => 'post_type',
                            'operator' => '==',
                            'value' => 'restaurant',
                        ),
                    ),
                ),
                'show_in_rest' => 1,
            )
        );
    }

    add_action('acf/init', 'register_chef_field_group');

    function register_chef_field_group() {
        if ( ! function_exists('acf_add_local_field_group') ) {
            return;
        }

        acf_add_local_field_group(
            array(
                'key' => 'group_chef_details',
                'title' => 'Chef Details',
                'fields' => array(
                    array(
                        'key' => 'field_chef_specialty',
                        'label' => 'Specialty',
                        'name' => 'specialty',
                        'type' => 'text',
                    ),
                    array(
                        'key' => 'field_chef_experience',
                        'label' => 'Experience',
                        'name' => 'experience',
                        'type' => 'text',
                    ),
                    array(
                        'key' => 'field_chef_origin',
                        'label' => 'Origin',
                        'name' => 'origin',
                        'type' => 'text',
                    ),
                    array(
                        'key' => 'field_chef_signature_dish',
                        'label' => 'Signature Dish',
                        'name' => 'signature_dish',
                        'type' => 'text',
                    ),
                    array(
                        'key' => 'field_chef_photo',
                        'label' => 'Photo',
                        'name' => 'photo',
                        'type' => 'image',
                        'return_format' => 'array',
                        'preview_size' => 'medium',
                        'library' => 'all',
                    ),
                ),
                'location' => array(
                    array(
                        array(
                            'param' => 'post_type',
                            'operator' => '==',
                            'value' => 'chef',
                        ),
                    ),
                ),
                'show_in_rest' => 1,
            )
        );
    }

    // week 14: one REST route per custom post type
    // /wp-json/twentytwentyone-child/v1/recipes
    // /wp-json/twentytwentyone-child/v1/restaurants
    // /wp-json/twentytwentyone-child/v1/chefs
    // /special stays as the recipe query from week 13
    add_action('rest_api_init', 'register_my_route2');

    function register_my_route2() {
        register_rest_route(
            'twentytwentyone-child/v1',
            '/special',
            array(
                'methods' => 'GET',
                'callback' => 'get_recipes_via_sql',
                'permission_callback' => '__return_true'
            )
        );

        register_rest_route(
            'twentytwentyone-child/v1',
            '/recipes',
            array(
                'methods' => 'GET',
                'callback' => 'get_recipes_via_sql',
                'permission_callback' => '__return_true'
            )
        );

        register_rest_route(
            'twentytwentyone-child/v1',
            '/restaurants',
            array(
                'methods' => 'GET',
                'callback' => 'get_restaurants_via_sql',
                'permission_callback' => '__return_true'
            )
        );

        register_rest_route(
            'twentytwentyone-child/v1',
            '/chefs',
            array(
                'methods' => 'GET',
                'callback' => 'get_chefs_via_sql',
                'permission_callback' => '__return_true'
            )
        );
    }

    // SQL query 1 of 3. WHERE limits rows to the recipe custom post type.
    function get_recipes_via_sql() {
        global $wpdb;

        $query = $wpdb->prepare(
            "SELECT p.ID, p.post_title, p.post_content, p.post_date,
                GROUP_CONCAT(
                    CONCAT(
                        pm.meta_key,
                        ':',
                        REPLACE(REPLACE(pm.meta_value, ',', ''), ':', '')
                    )
                    ORDER BY pm.meta_key
                    SEPARATOR ','
                ) AS acf_fields
            FROM {$wpdb->posts} p
            INNER JOIN {$wpdb->postmeta} pm ON p.ID = pm.post_id
            WHERE p.post_type = %s
                AND p.post_status = %s
                AND p.post_type NOT IN ('post', 'page')
                AND pm.meta_key IN (%s, %s, %s, %s, %s)
            GROUP BY p.ID, p.post_title, p.post_content, p.post_date",
            'recipe',
            'publish',
            'cuisine',
            'prep_time',
            'servings',
            'difficulty',
            'photo'
        );

        return week14_sql_response( $query, 'empty_recipes', 'There are no recipes to display' );
    }

    // SQL query 2 of 3. WHERE limits rows to the restaurant custom post type.
    function get_restaurants_via_sql() {
        global $wpdb;

        $query = $wpdb->prepare(
            "SELECT p.ID, p.post_title, p.post_content, p.post_date,
                GROUP_CONCAT(
                    CONCAT(
                        pm.meta_key,
                        ':',
                        REPLACE(REPLACE(pm.meta_value, ',', ''), ':', '')
                    )
                    ORDER BY pm.meta_key
                    SEPARATOR ','
                ) AS acf_fields
            FROM {$wpdb->posts} p
            INNER JOIN {$wpdb->postmeta} pm ON p.ID = pm.post_id
            WHERE p.post_type = %s
                AND p.post_status = %s
                AND p.post_type NOT IN ('post', 'page')
                AND pm.meta_key IN (%s, %s, %s, %s, %s)
            GROUP BY p.ID, p.post_title, p.post_content, p.post_date",
            'restaurant',
            'publish',
            'neighborhood',
            'price',
            'specialty',
            'seating',
            'photo'
        );

        return week14_sql_response( $query, 'empty_restaurants', 'There are no restaurants to display' );
    }

    // SQL query 3 of 3. WHERE limits rows to the chef custom post type.
    function get_chefs_via_sql() {
        global $wpdb;

        $query = $wpdb->prepare(
            "SELECT p.ID, p.post_title, p.post_content, p.post_date,
                GROUP_CONCAT(
                    CONCAT(
                        pm.meta_key,
                        ':',
                        REPLACE(REPLACE(pm.meta_value, ',', ''), ':', '')
                    )
                    ORDER BY pm.meta_key
                    SEPARATOR ','
                ) AS acf_fields
            FROM {$wpdb->posts} p
            INNER JOIN {$wpdb->postmeta} pm ON p.ID = pm.post_id
            WHERE p.post_type = %s
                AND p.post_status = %s
                AND p.post_type NOT IN ('post', 'page')
                AND pm.meta_key IN (%s, %s, %s, %s, %s)
            GROUP BY p.ID, p.post_title, p.post_content, p.post_date",
            'chef',
            'publish',
            'specialty',
            'experience',
            'origin',
            'signature_dish',
            'photo'
        );

        return week14_sql_response( $query, 'empty_chefs', 'There are no chefs to display' );
    }

    function week14_sql_response( $query, $error_code, $error_message ) {
        global $wpdb;

        $results = $wpdb->get_results( $query );

        if ( empty($results) ) {
            return new WP_Error(
                $error_code,
                $error_message,
                array('status' => 404)
            );
        }

        $response = new WP_REST_Response($results);
        $response -> set_status(200);
        // Match Next.js ISR so the Pantheon edge does not keep JSON for a week.
        $response -> header( 'Cache-Control', 'public, max-age=60' );

        return $response;
    }
